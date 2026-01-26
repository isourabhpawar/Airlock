'use client';

import { WORKFLOWS } from '@/lib/dashboard-data';
import { BadgeCheck, Play, Settings2, BarChart2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { SchemaBuilder } from '@/components/dashboard/SchemaBuilder';

export default function WorkflowsPage() {
  const [workflows, setWorkflows] = useState(WORKFLOWS);
  const [configuringId, setConfiguringId] = useState<string | null>(null);

  const toggleWorkflow = (id: string) => {
    setWorkflows(prev => prev.map(w => 
      w.id === id ? { ...w, status: w.status === 'active' ? 'inactive' : 'active' } : w
    ));
  };
  
  const activeWorkflow = workflows.find(w => w.id === configuringId);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground mb-2">Agents Lab</h1>
          <p className="text-muted-foreground">Configure and monitor your AI Agents.</p>
        </div>
        <Button variant="primary" glow>
          <Play className="h-4 w-4 mr-2" />
          Create New Agent
        </Button>
      </div>

      <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
        {workflows.map((agent) => (
          <div 
            key={agent.id} 
            className="group relative flex flex-col p-6 rounded-2xl bg-card-bg border border-card-border hover:border-emerald-500/30 transition-all duration-300"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500 group-hover:scale-110 transition-transform">
                <agent.icon className="h-6 w-6" />
              </div>
              <div 
                onClick={() => toggleWorkflow(agent.id)}
                className={cn(
                  "relative h-6 w-11 rounded-full cursor-pointer transition-colors duration-200 ease-in-out bg-muted",
                  agent.status === 'active' ? 'bg-emerald-500' : 'bg-muted-foreground/30'
                )}
              >
                <div 
                  className={cn(
                    "absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ease-in-out",
                    agent.status === 'active' ? 'translate-x-5' : 'translate-x-0'
                  )}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-lg font-bold text-foreground">{agent.name}</h3>
              {agent.category === 'Finance' && <BadgeCheck className="h-4 w-4 text-emerald-500" />}
            </div>
            
            <p className="text-sm text-muted-foreground mb-6 flex-grow leading-relaxed">
              {agent.description}
            </p>

            <div className="grid grid-cols-2 gap-4 py-4 border-t border-card-border mb-6">
               <div>
                  <p className="text-xs text-muted-foreground mb-1">Processed</p>
                  <p className="font-mono text-foreground text-lg">{agent.stats.processed}</p>
               </div>
               <div>
                  <p className="text-xs text-muted-foreground mb-1">Accuracy</p>
                  <div className="flex items-center gap-1 text-emerald-500">
                    <BarChart2 className="h-3 w-3" />
                    <span className="font-mono text-lg">{agent.stats.accuracy}%</span>
                  </div>
               </div>
            </div>

            <div className="flex items-center gap-3 mt-auto">
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 w-full"
                onClick={() => setConfiguringId(agent.id)}
              >
                <Settings2 className="h-4 w-4 mr-2" />
                Configure
              </Button>
            </div>
          </div>
        ))}
      </div>
      
      <SchemaBuilder 
        isOpen={!!configuringId} 
        onClose={() => setConfiguringId(null)} 
        workflowName={activeWorkflow?.name || ''} 
      />
    </div>
  );
}
