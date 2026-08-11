@isTest
private class TaskControllerTest {
    @isTest
    static void testCreateTask() {
        Task__c task = TaskController.createTask('Buy milk');

        List<Task__c> tasks = [SELECT Id, Name, Is_Completed__c FROM Task__c WHERE Id = :task.Id];
        Assert.areEqual(1, tasks.size());
        Assert.areEqual('Buy milk', tasks[0].Name);
        Assert.areEqual(false, tasks[0].Is_Completed__c);
    }

    @isTest
    static void testGetTasks() {
        insert new Task__c(Name = 'Task 1');
        insert new Task__c(Name = 'Task 2');

        Test.startTest();
        List<Task__c> tasks = TaskController.getTasks();
        Test.stopTest();

        Assert.areEqual(2, tasks.size());
    }

    @isTest
    static void testUpdateTaskStatus() {
        Task__c task = new Task__c(Name = 'Task to complete');
        insert task;

        Test.startTest();
        TaskController.updateTaskStatus(task.Id, true);
        Test.stopTest();

        Task__c updated = [SELECT Is_Completed__c FROM Task__c WHERE Id = :task.Id];
        Assert.areEqual(true, updated.Is_Completed__c);
    }

    @isTest
    static void testUpdateTaskName() {
        Task__c task = new Task__c(Name = 'Old name');
        insert task;

        Test.startTest();
        TaskController.updateTaskName(task.Id, 'New name');
        Test.stopTest();

        Task__c updated = [SELECT Name FROM Task__c WHERE Id = :task.Id];
        Assert.areEqual('New name', updated.Name);
    }

    @isTest
    static void testDeleteTask() {
        Task__c task = new Task__c(Name = 'Task to delete');
        insert task;

        Test.startTest();
        TaskController.deleteTask(task.Id);
        Test.stopTest();

        List<Task__c> tasks = [SELECT Id FROM Task__c WHERE Id = :task.Id];
        Assert.areEqual(0, tasks.size());
    }
}
