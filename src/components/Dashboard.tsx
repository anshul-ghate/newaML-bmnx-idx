import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Database, 
  Brain, 
  GitBranch, 
  Shield, 
  Activity, 
  MessageSquare,
  TrendingUp,
  Users,
  Zap,
  CheckCircle
} from 'lucide-react';
import DataIngestion from './DataIngestion';
import AutoMLWorkflow from './AutoMLWorkflow';
import ExperimentTracking from './ExperimentTracking';
import ModelRegistry from './ModelRegistry';
import AIAgent from './AIAgent';
import Monitoring from './Monitoring';
import Governance from './Governance';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const stats = [
    { label: 'Active Experiments', value: '24', icon: Brain, change: '+12%' },
    { label: 'Models in Production', value: '8', icon: CheckCircle, change: '+2' },
    { label: 'Datasets Processed', value: '156', icon: Database, change: '+8%' },
    { label: 'Compliance Score', value: '94%', icon: Shield, change: '+3%' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Brain className="h-8 w-8 text-blue-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  AutoML Enterprise Platform
                </h1>
              </div>
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                <Activity className="h-3 w-3 mr-1" />
                All Systems Operational
              </Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Users className="h-4 w-4 mr-2" />
                Team
              </Button>
              <Button size="sm">
                <Zap className="h-4 w-4 mr-2" />
                New Project
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 lg:w-auto lg:grid-cols-7">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="data" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Data
            </TabsTrigger>
            <TabsTrigger value="automl" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              AutoML
            </TabsTrigger>
            <TabsTrigger value="experiments" className="flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              Experiments
            </TabsTrigger>
            <TabsTrigger value="models" className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4" />
              Models
            </TabsTrigger>
            <TabsTrigger value="monitoring" className="flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Monitoring
            </TabsTrigger>
            <TabsTrigger value="governance" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Governance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat, index) => (
                <Card key={index} className="relative overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">
                      {stat.label}
                    </CardTitle>
                    <stat.icon className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground">
                      <span className="text-green-600">{stat.change}</span> from last month
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                  <CardDescription>Latest experiments and deployments</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Model XGBoost_v2.1 deployed to production</p>
                      <p className="text-xs text-muted-foreground">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Experiment RandomForest_exp completed</p>
                      <p className="text-xs text-muted-foreground">4 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Data drift alert for CustomerChurn model</p>
                      <p className="text-xs text-muted-foreground">6 hours ago</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5" />
                    AI Supervisor
                  </CardTitle>
                  <CardDescription>Your intelligent ML assistant</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <p className="text-sm">
                        🤖 I've identified 3 models that could benefit from retraining based on recent performance metrics. 
                        Would you like me to schedule automated retraining?
                      </p>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => setActiveTab('automl')}
                      className="w-full"
                    >
                      Chat with AI Supervisor
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="data">
            <DataIngestion />
          </TabsContent>

          <TabsContent value="automl">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <AutoMLWorkflow />
              </div>
              <div>
                <AIAgent />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="experiments">
            <ExperimentTracking />
          </TabsContent>

          <TabsContent value="models">
            <ModelRegistry />
          </TabsContent>

          <TabsContent value="monitoring">
            <Monitoring />
          </TabsContent>

          <TabsContent value="governance">
            <Governance />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}