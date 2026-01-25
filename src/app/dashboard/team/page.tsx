'use client';

import { Users, Mail, Shield, MoreVertical, Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const USERS = [
  { id: 1, name: 'Alice Chen', email: 'alice@airlock.ai', role: 'Admin', status: 'Active' },
  { id: 2, name: 'Bob Smith', email: 'bob@airlock.ai', role: 'Editor', status: 'Active' },
  { id: 3, name: 'Charlie Davis', email: 'charlie@airlock.ai', role: 'Viewer', status: 'Active' },
  { id: 4, name: 'Diana Prince', email: 'diana@airlock.ai', role: 'Viewer', status: 'Invited' },
];

export default function TeamPage() {
  return (
    <div className="space-y-8">
       <div className="flex items-center justify-between">
          <div>
             <h1 className="text-2xl font-bold text-foreground mb-2">Team & Permissions</h1>
             <p className="text-muted-foreground">Manage access to your Airlock workspace.</p>
          </div>
          <Button variant="primary" glow>
             <Mail className="h-4 w-4 mr-2" />
             Invite Member
          </Button>
       </div>

       <div className="grid lg:grid-cols-3 gap-6">
          {/* Main User List */}
          <div className="lg:col-span-2 rounded-2xl bg-card-bg border border-card-border overflow-hidden">
             <div className="p-4 border-b border-card-border bg-background/30 flex items-center justify-between">
                <h3 className="font-bold text-foreground">All Members</h3>
                <span className="text-xs text-muted-foreground">4 / 10 Seats Used</span>
             </div>
             <div className="divide-y divide-card-border">
                {USERS.map((user) => (
                   <div key={user.id} className="p-4 flex items-center justify-between hover:bg-foreground/5 transition-colors group">
                      <div className="flex items-center gap-3">
                         <div className="h-10 w-10 rounded-full bg-muted flex items-center justify-center font-bold text-muted-foreground">
                            {user.name[0]}
                         </div>
                         <div>
                            <p className="text-sm font-medium text-foreground">{user.name}</p>
                            <p className="text-xs text-muted-foreground">{user.email}</p>
                         </div>
                      </div>
                      <div className="flex items-center gap-4">
                         <span className={`px-2 py-0.5 rounded text-xs font-medium border ${user.status === 'Active' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'}`}>
                            {user.status}
                         </span>
                         <div className="flex items-center gap-2">
                             <span className="text-sm text-muted-foreground hidden sm:block">{user.role}</span>
                             <button className="p-1 text-muted-foreground hover:text-foreground">
                                <MoreVertical className="h-4 w-4" />
                             </button>
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </div>

          {/* Groups Sidebar */}
          <div className="space-y-6">
             <div className="p-6 rounded-2xl bg-card-bg border border-card-border">
                <div className="flex items-center justify-between mb-4">
                   <h3 className="font-bold text-foreground">User Groups</h3>
                   <button className="text-emerald-500 hover:text-emerald-600">
                      <Plus className="h-4 w-4" />
                   </button>
                </div>
                <div className="space-y-2">
                   {['Finance Team', 'Legal & Compliance', 'Developers'].map((group) => (
                      <div key={group} className="flex items-center justify-between p-3 rounded-lg bg-background hover:bg-foreground/5 cursor-pointer transition-colors border border-card-border">
                         <div className="flex items-center gap-3">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-foreground/80">{group}</span>
                         </div>
                         <span className="text-xs text-muted-foreground">3 members</span>
                      </div>
                   ))}
                </div>
             </div>

             <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500/10 to-card-bg border border-emerald-500/20">
                <div className="flex items-center gap-3 mb-2">
                   <Shield className="h-5 w-5 text-emerald-500" />
                   <h3 className="font-bold text-foreground">SSO & Audit</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                   Upgrade to Enterprise to enable SAML/Okta SSO and access audit logs.
                </p>
                <Button variant="outline" size="sm" className="w-full bg-background border-emerald-500/30 text-emerald-500 hover:text-emerald-600">
                   Contact Sales
                </Button>
             </div>
          </div>
       </div>
    </div>
  );
}
