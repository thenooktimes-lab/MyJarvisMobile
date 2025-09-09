import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Bell, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";

export function TaskManager() {
  const { data: tasks = [] } = useQuery({
    queryKey: ['/api/tasks'],
    staleTime: 30000,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return apiRequest('PATCH', `/api/tasks/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
    },
  });

  const toggleTask = (taskId: string, completed: boolean) => {
    updateTaskMutation.mutate({
      id: taskId,
      updates: { completed: !completed }
    });
  };

  // Demo tasks if none exist
  const demoTasks = [
    {
      id: '1',
      title: 'Team meeting at 3 PM',
      description: 'Today, 15:00',
      completed: false
    },
    {
      id: '2',
      title: 'Buy groceries',
      description: 'Completed',
      completed: true
    }
  ];

  const displayTasks = tasks.length > 0 ? tasks : demoTasks;

  return (
    <div className="px-4 mb-6" data-testid="task-manager">
      <div className="holographic rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-orbitron text-md font-semibold holographic-text">
            Tasks & Reminders
          </h3>
          <Button
            size="icon"
            variant="ghost"
            data-testid="button-add-task"
          >
            <Plus className="text-accent w-4 h-4" />
          </Button>
        </div>
        
        <div className="space-y-2">
          {displayTasks.length === 0 ? (
            <div className="text-center py-4 text-muted-foreground">
              <p className="text-sm">No tasks yet</p>
              <p className="text-xs">Add a task to get started</p>
            </div>
          ) : (
            displayTasks.map((task: any) => (
              <div
                key={task.id}
                className="flex items-center space-x-3 p-2 bg-muted/20 rounded-lg hover-elevate"
                data-testid={`task-${task.id}`}
              >
                <button
                  onClick={() => toggleTask(task.id, task.completed)}
                  className={`w-4 h-4 rounded-full border-2 border-accent flex items-center justify-center ${
                    task.completed ? 'bg-accent' : ''
                  }`}
                  data-testid={`button-toggle-task-${task.id}`}
                >
                  {task.completed && <Check className="w-2 h-2 text-accent-foreground" />}
                </button>
                
                <div className="flex-1">
                  <p className={`text-sm font-medium ${task.completed ? 'line-through opacity-60' : ''}`}>
                    {task.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {task.description || (task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '')}
                  </p>
                </div>
                
                <Bell className="text-accent text-sm w-4 h-4" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
