import { gql } from '@apollo/client';
import type { TypedDocumentNode } from '@apollo/client';

export interface TaskSummary {
  id: string;
  title: string;
  priority: string;
  status: string;
  dueTime: string;
  assignedToResident: { residentId: string; firstName: string; lastName: string } | null;
  assignedToCaregiver: { id: string; firstName: string; lastName: string } | null;
}

export interface TaskDetails extends TaskSummary {
  version: number;
  description: string | null;
  completionNote: string | null;
}

type TaskSchedule = { tasks: TaskSummary[] };

const summaryFields = gql`
  fragment ScheduleTask on CareTaskListItem {
    id title priority status dueTime
    assignedToCaregiver { id firstName lastName }
    assignedToResident { residentId firstName lastName }
  }
`;

export const GET_TASK_SCHEDULE: TypedDocumentNode<{ today: TaskSummary[]; tomorrow: TaskSummary[] }> = gql`
  query GetTaskSchedule {
    today: todayCareTasks { ...ScheduleTask }
    tomorrow: tomorrowCareTasks { ...ScheduleTask }
  }
  ${summaryFields}
`;

export const GET_TODAY_CARE_TASKS: TypedDocumentNode<TaskSchedule> = gql`
  query GetTodayCareTasks { tasks: todayCareTasks { ...ScheduleTask } }
  ${summaryFields}
`;

export const GET_CARE_TASK_DETAILS:TypedDocumentNode<{ careTaskDetails: TaskDetails | null }, { careTaskId: string }> = gql`
  query GetCareTaskDetails($careTaskId: String!) {
    careTaskDetails(careTaskId: $careTaskId) {
      id
      title
      description
      version
      priority
      status
      dueTime
      completionNote
      assignedToCaregiver {
        id
        firstName
        lastName
      }
      assignedToResident {
        residentId
        firstName
        lastName
      }
    }
  }
`;  

export const GET_TOMORROW_CARE_TASKS: TypedDocumentNode<TaskSchedule> = gql`
  query GetTomorrowCareTasks { tasks: tomorrowCareTasks { ...ScheduleTask } }
  ${summaryFields}
`;
export const SEARCH_RESIDENTS:TypedDocumentNode<{ residentList: NonNullable<TaskSummary['assignedToResident']>[] }> = gql`
  query SearchResidents{
    residentList: careTaskResidents {
      residentId
      firstName
      lastName
    }
  }
`;

export const SEARCH_CAREGIVERS:TypedDocumentNode<{ caregiverList: NonNullable<TaskSummary['assignedToCaregiver']>[] }, { search: string }> = gql`
  query SearchTaskCaregivers($search: String!) {
    caregiverList: careTaskCaregivers(search: $search) {
      id
      firstName
      lastName
    }
  }
`;
