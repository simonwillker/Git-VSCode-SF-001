public with sharing class TaskController {
    @AuraEnabled(cacheable=true)
    public static List<Task__c> getTasks() {
        return [
            SELECT Id, Name, Is_Completed__c
            FROM Task__c
            WITH USER_MODE
            ORDER BY CreatedDate DESC
        ];
    }

    @AuraEnabled
    public static Task__c createTask(String taskName) {
        Task__c task = new Task__c(Name = taskName);
        insert as user task;
        return task;
    }

    @AuraEnabled
    public static void deleteTask(Id taskId) {
        Task__c task = new Task__c(Id = taskId);
        delete as user task;
    }

    @AuraEnabled
    public static void updateTaskStatus(Id taskId, Boolean isCompleted) {
        Task__c task = new Task__c(Id = taskId, Is_Completed__c = isCompleted);
        update as user task;
    }

    @AuraEnabled
    public static void updateTaskName(Id taskId, String taskName) {
        Task__c task = new Task__c(Id = taskId, Name = taskName);
        update as user task;
    }
}
