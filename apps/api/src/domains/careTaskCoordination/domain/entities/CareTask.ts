import { CareTaskTitle } from '../valueObjects/CareTaskTitle';
import { CareTaskDescription } from '../valueObjects/CareTaskDescription';
import { CareTaskPriority } from '../valueObjects/CareTaskPriority';
import { CareTaskStatus } from '../valueObjects/CareTaskStatus';
import { DueTime } from '../valueObjects/DueTime';
import { CareTaskNotes } from '../types/CareTaskNotes';
import { CareTaskSnapshot } from '../types/CareTaskSnapshot';

const amendableStatuses = ["ASSIGNED", "IN_PROGRESS", "NEED_ASSISTANCE", "UNABLE_TO_COMPLETE"];

export const staleCareTaskMessage = "This care task has changed. Reload the latest version before saving.";

export class CareTask {

    private version?: number;
    private _completionNote: string | null = null;
    private _careTaskNotes: CareTaskNotes[] = [];
    private constructor(
        private _id: string,
        private _title: CareTaskTitle,
        private _priority: CareTaskPriority,
        private _status: CareTaskStatus,
        private _dueTime: DueTime,
        private _assignedResidentId: string,
        private _description?: CareTaskDescription,
        private _assignedCaregiverId?: string,

    ) { }

    public static create(
        title: CareTaskTitle,
        description: CareTaskDescription,
        priority: CareTaskPriority,
        status: CareTaskStatus,
        dueTime: DueTime,
        assignedCaregiverId: string,
        assignedResidentId: string,
    ): CareTask {
        if (!assignedCaregiverId?.trim() || status.getStatus() !== "ASSIGNED") {
            throw new Error("A new care task must be assigned to a selected caregiver.");
        }
        return new CareTask(crypto.randomUUID(), title, priority, status, dueTime, assignedResidentId, description, assignedCaregiverId);
    }

    public cancelCareTask(): void {
        if (["COMPLETED", "CANCELLED", "MISSED"].includes(this._status.getStatus())) {
            throw new Error("Cannot cancel a care task that is already completed or cancelled");
        }
        this._status = CareTaskStatus.create('CANCELLED');
    }


    public completeCareTask(completionNote?: string): void {
        if (["COMPLETED", "CANCELLED", "MISSED"].includes(this._status.getStatus())) {
            throw new Error("Cannot complete a care task that is already completed or cancelled");
        }
        this._status = CareTaskStatus.create('COMPLETED');
        if(completionNote)
            this._completionNote = completionNote;
    }

    public assertVersion(expectedVersion: number): void {
        if (this.version !== expectedVersion) throw new Error(staleCareTaskMessage);
    }

    public amend(changes: { title?: CareTaskTitle; description?: CareTaskDescription; priority: CareTaskPriority }): void {
        if (!this._assignedCaregiverId || !amendableStatuses.includes(this._status.getStatus())) {
            throw new Error("Only assigned, outstanding care tasks can be amended.");
        }
        this.requireFutureDeadline();
        if (changes.title) this._title = changes.title;
        if (changes.description) this._description = changes.description;
        this._priority = changes.priority;
    }

    private requireFutureDeadline(): void {
        if (this._dueTime.getDueTime().getTime() <= Date.now()) {
            throw new Error("The care task deadline has passed.");
        }
    }

    public reactivate(caregiverId: string): void {
        if (this._status.getStatus() !== "CANCELLED") throw new Error("Only cancelled care tasks can be reactivated.");
        this.requireFutureDeadline();
        if (!caregiverId?.trim()) throw new Error("Select a caregiver to reactivate the care task.");
        this._assignedCaregiverId = caregiverId;
        this._status = CareTaskStatus.create("ASSIGNED");
    }

    public addCareTaskNote(note: CareTaskNotes): void {
        if (["COMPLETED", "CANCELLED", "MISSED"].includes(this._status.getStatus())) {
            throw new Error("Cannot add a note to a care task that is already completed or cancelled");
        }
        if (!this._careTaskNotes) {
            this._careTaskNotes = [];
        }
        this._careTaskNotes.push(note);
    }

    public getId(): string {
        return this._id;
    }

    public markAsOverdue(currentTime: Date): void {
        if (["COMPLETED", "CANCELLED", "MISSED"].includes(this._status.getStatus())) {
            throw new Error("Cannot mark a care task as overdue that is already completed or cancelled");
        }

        if (currentTime.getTime() <= this._dueTime.getDueTime().getTime()) {
            throw new Error(
                "Cannot mark a CareTask as overdue before its due time!"
            )
        }
        this._status = CareTaskStatus.create('OVERDUE');
    }

    public markAsMissed(): void {
        if (["COMPLETED", "CANCELLED", "MISSED"].includes(this._status.getStatus())) {
            throw new Error("Cannot mark a care task as missed that is already completed or cancelled");
        }
        this._status = CareTaskStatus.create('MISSED');
    }


    public getSnapshot(): CareTaskSnapshot {
        return {
            id: this._id,
            version: this.version,
            title: this._title.getTitle(),
            description: this._description ? this._description.getDescription() : '',
            dueTime: this._dueTime.getDueTime(),
            priority: this._priority.getPriority(),
            status: this._status.getStatus(),
            assignedToResidentId: this._assignedResidentId,
            assignedToCaregiverId: this._assignedCaregiverId,
            residentId: this._assignedResidentId,
            completionNote: this._completionNote,
            notes: this._careTaskNotes
        };
    }

    public static rehydrate(snapshot: CareTaskSnapshot): CareTask {
        const careTask = new CareTask(
            snapshot.id,
            CareTaskTitle.create(snapshot.title),
            CareTaskPriority.create(snapshot.priority),
            CareTaskStatus.create(snapshot.status),
            DueTime.fromStored(snapshot.dueTime),
            snapshot.assignedToResidentId,
            CareTaskDescription.create(snapshot.description),
            snapshot.assignedToCaregiverId
        );

        careTask.version = snapshot.version;
        if (snapshot.completionNote) {
            careTask._completionNote = snapshot.completionNote;
        }

        if (snapshot.notes) {
            careTask._careTaskNotes = snapshot.notes;
        }

        return careTask;
    }

    public assignToCaregiver(caregiverId: string): void {
        if (["COMPLETED", "CANCELLED", "MISSED"].includes(this._status.getStatus())) {
            throw new Error("Canceled or Completed care task cannot be assigned");
        }

        if (!caregiverId?.trim()) throw new Error("Select a caregiver.");
        this._assignedCaregiverId = caregiverId;
    }

    public rescheduel(input: {newScheduel: DueTime }): void {
        if (["COMPLETED", "CANCELLED", "MISSED"].includes(this._status.getStatus())) {
            throw new Error("Canceled or Completed care task cannot be prioritized");
        }

        if(input.newScheduel.getDueTime().getTime() <= this._dueTime.getDueTime().getTime()) {
            throw new Error("New due time must be in the future");
        }

        this._dueTime = input.newScheduel;
    }



}
