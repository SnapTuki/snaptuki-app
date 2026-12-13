import { useState } from 'react';
import { useMutation, useQuery } from '@apollo/client/react';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';
import { X, Plus, Loader2 } from 'lucide-react';
import { ClinicalScheduler } from './ClinicalScheduler';
import { CaregiverSelect } from './CaregiverSelect';
import { SEARCH_RESIDENTS } from '../graphql/queries';
import { CREATE_ADHOC_TASK } from '../graphql/mutations';

// Validation Schema
const DispatchSchema = Yup.object().shape({
  title: Yup.string().min(3, 'Title too short').required('Required'),
  caregiverId: Yup.string().required('Select a caregiver'),
  residentId: Yup.string().required('Please select a resident'),
  priority: Yup.string().required(),
  dueTime: Yup.date().required('Due date is required'),
});

export function DispatchDrawer({ onClose, onSuccess, residentId }: {
  onClose: () => void; onSuccess: () => void; residentId?: string;
}) {
  const [residentSearch, setResidentSearch] = useState('');

  const { data: resData } = useQuery(SEARCH_RESIDENTS, { fetchPolicy: 'no-cache' });
  const [initialDueTime] = useState(() => new Date(Date.now() + 30 * 60000).toISOString());

  const [createTask, { loading }] = useMutation(CREATE_ADHOC_TASK);
  const residents = resData?.residentList ?? [];

  const [error, setError] = useState('');

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      <div onClick={onClose} className="absolute inset-0 bg-black/30 backdrop-blur-sm" />

      <Formik
        initialValues={{
          title: '',
          description: '',
          residentId: residentId ?? '',
          residentName: '',
          caregiverId: '',
          assignedCaregiver: null,
          priority: 'NORMAL',
          dueTime: initialDueTime,
        }}
        validationSchema={DispatchSchema}
        onSubmit={async (values) => {
          try {
            await createTask({
              variables: {
                input: {
                  title: values.title,
                  description: values.description,
                  priority: values.priority,
                  residentId: values.residentId,
                  caregiverId: values.caregiverId,
                  dueTime: values.dueTime,
                  status: "ASSIGNED"
                },
              },
            });
            onSuccess();
            onClose();
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not create care task.');
          }
        }}
      >
        {({ values, setFieldValue }) => (
          <Form className="relative w-full max-w-xl h-full bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
            <div className="h-16 shrink-0 border-b border-slate-200 px-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">Create Task</h2>
                <p className="text-xs text-slate-500">Dispatch new care task</p>
              </div>
              <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-slate-100">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">Task Title</label>
                <Field
                  name="title"
                  placeholder="Medication administration"
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">Description</label>
                <Field
                  as="textarea"
                  name="description"
                  rows={5}
                  placeholder="Clinical notes..."
                  className="w-full border border-slate-200 rounded-xl p-3 text-sm outline-none resize-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">Resident</label>
                {values.residentId ? (
                  <div className="flex items-center justify-between border border-cyan-200 bg-cyan-50 rounded-xl p-3">
                    <span className="font-medium text-sm">{values.residentName || residents.filter(r => r.residentId === residentId).map(r => r.firstName + ' ' + r.lastName).join('')}</span>
                    <button
                      hidden={!!residentId}
                      type="button"
                      onClick={() => {
                        setFieldValue('residentId', '');
                        setFieldValue('residentName', '');
                      }}
                    >
                      <X className="w-4 h-4 text-slate-500" />
                    </button>
                  </div>
                ) : (
                  <>
                    <input
                      value={residentSearch}
                      onChange={(e) => setResidentSearch(e.target.value)}
                      placeholder="Search resident..."
                      className="w-full border border-slate-200 rounded-xl p-3 text-sm"
                    />
                    {residentSearch && residents.length > 0 && (
                      <div className="mt-2 border border-slate-200 rounded-xl overflow-hidden">
                        {residents.filter(res => (res.firstName + ' ' + res.lastName).toLowerCase().includes(residentSearch.trim().toLowerCase())).map((res) => (
                          <button
                            key={res.residentId}
                            type="button"
                            className="w-full text-left px-4 py-3 hover:bg-slate-50 border-b last:border-b-0"
                            onClick={() => {
                              setFieldValue('residentId', res.residentId);
                              setFieldValue('residentName', `${res.firstName} ${res.lastName}`);
                              setResidentSearch('');
                            }}
                          >
                            {res.firstName} {res.lastName}
                          </button>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>

              <CaregiverSelect
                value={values.assignedCaregiver}
                onChange={(cg) => {
                  setFieldValue('caregiverId', cg?.id || '');
                  setFieldValue('assignedCaregiver', cg);
                }}
              />

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-2">Schedule</label>
                <ClinicalScheduler
                  value={values.dueTime}
                  onChange={(iso) => setFieldValue('dueTime', iso)}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-500 mb-3">Priority</label>
                <div className="grid grid-cols-4 gap-2">
                  {['LOW', 'NORMAL', 'HIGH', 'CRITICAL'].map((priority) => (
                    <button
                      key={priority}
                      type="button"
                      onClick={() => setFieldValue('priority', priority)}
                      className={`h-11 rounded-xl border text-xs font-medium transition-all ${values.priority === priority
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-500 border-slate-200'
                        }`}
                    >
                      {priority}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {error && <p role="alert" className="px-5 text-rose-700">{error}</p>}
            <div className="border-t border-slate-200 p-5 bg-white flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !values.title || !values.residentId || !values.caregiverId}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-600 text-white text-sm font-medium disabled:opacity-50 flex items-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Plus className="w-4 h-4" /> Create Task</>}
              </button>
            </div>
          </Form>
        )}
      </Formik>
    </div>
  );
}
