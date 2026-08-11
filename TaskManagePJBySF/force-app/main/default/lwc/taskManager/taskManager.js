import { LightningElement, wire } from 'lwc';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import getTasks from '@salesforce/apex/TaskController.getTasks';
import createTask from '@salesforce/apex/TaskController.createTask';
import deleteTask from '@salesforce/apex/TaskController.deleteTask';
import updateTaskStatus from '@salesforce/apex/TaskController.updateTaskStatus';
import updateTaskName from '@salesforce/apex/TaskController.updateTaskName';

export default class TaskManager extends LightningElement {
    newTaskName = '';
    wiredTasksResult;
    rawTasks = [];
    isLoading = false;

    editingTaskId = null;
    editingName = '';

    @wire(getTasks)
    wiredTasks(result) {
        this.wiredTasksResult = result;
        if (result.data) {
            this.rawTasks = result.data;
        } else if (result.error) {
            this.showToast('Error', this.reduceError(result.error), 'error');
        }
    }

    get tasks() {
        return this.rawTasks.map((task) => ({
            ...task,
            rowClass: task.Is_Completed__c ? 'task-item completed' : 'task-item',
            isEditing: task.Id === this.editingTaskId,
            editingName: task.Id === this.editingTaskId ? this.editingName : ''
        }));
    }

    get hasTasks() {
        return this.rawTasks.length > 0;
    }

    get isAddDisabled() {
        return !this.newTaskName || !this.newTaskName.trim();
    }

    get isSaveDisabled() {
        return !this.editingName || !this.editingName.trim();
    }

    handleNameChange(event) {
        this.newTaskName = event.target.value;
    }

    async handleAddTask() {
        const name = this.newTaskName.trim();
        if (!name) {
            return;
        }
        this.isLoading = true;
        try {
            await createTask({ taskName: name });
            this.newTaskName = '';
            await refreshApex(this.wiredTasksResult);
            this.showToast('Success', 'Task added', 'success');
        } catch (error) {
            this.showToast('Error adding task', this.reduceError(error), 'error');
        } finally {
            this.isLoading = false;
        }
    }

    async handleToggleComplete(event) {
        const taskId = event.target.dataset.id;
        const isCompleted = event.target.checked;
        try {
            await updateTaskStatus({ taskId, isCompleted });
            await refreshApex(this.wiredTasksResult);
        } catch (error) {
            this.showToast('Error updating task', this.reduceError(error), 'error');
        }
    }

    async handleDeleteTask(event) {
        const taskId = event.target.dataset.id;
        try {
            await deleteTask({ taskId });
            await refreshApex(this.wiredTasksResult);
            this.showToast('Success', 'Task deleted', 'success');
        } catch (error) {
            this.showToast('Error deleting task', this.reduceError(error), 'error');
        }
    }

    handleEditClick(event) {
        const taskId = event.target.dataset.id;
        const task = this.rawTasks.find((t) => t.Id === taskId);
        this.editingTaskId = taskId;
        this.editingName = task ? task.Name : '';
    }

    handleEditingNameChange(event) {
        this.editingName = event.target.value;
    }

    handleCancelEdit() {
        this.editingTaskId = null;
        this.editingName = '';
    }

    async handleSaveEdit(event) {
        const taskId = event.target.dataset.id;
        const name = this.editingName.trim();
        if (!name) {
            return;
        }
        try {
            await updateTaskName({ taskId, taskName: name });
            this.editingTaskId = null;
            this.editingName = '';
            await refreshApex(this.wiredTasksResult);
            this.showToast('Success', 'Task updated', 'success');
        } catch (error) {
            this.showToast('Error updating task', this.reduceError(error), 'error');
        }
    }

    showToast(title, message, variant) {
        this.dispatchEvent(new ShowToastEvent({ title, message, variant }));
    }

    reduceError(error) {
        return (error && error.body && error.body.message) || error.message || 'Unknown error';
    }
}
