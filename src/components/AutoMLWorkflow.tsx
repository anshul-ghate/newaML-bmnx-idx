import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Settings, 
  Brain, 
  Zap, 
  Target,
  TrendingUp,
  Clock,
  CheckCircle2
} from 'lucide-react';

interface WorkflowStep {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  progress: number;
  duration?: string;
}

export default function AutoMLWorkflow() {
  const [isRunning, setIsRunning] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [selectedTarget, setSelectedTarget] = useState('');
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>([
    { id: '1', name: 'Data Preprocessing', status: 'pending', progress: 0 },
    { id: '2', name: 'Feature Engineering', status: 'pending', progress: 0 },
    { id: '3', name: 'Algorithm Selection', status: 'pending', progress: 0 },
    { id: '4', name: 'Hyperparameter Tuning', status: 'pending', progress: 0 },
    { id: '5', name: 'Model Training', status: 'pending', progress: 0 },
    { id: '6', name: 'Model Evaluation', status: 'pending', progress: 0 },
  ]);

  const [currentResults, setCurrentResults] = useState({
    bestModel: 'XGBoost',
    accuracy: 0.942,
    precision: 0.938,
    recall: 0.945,
    f1Score: 0.941,
    auc: 0.967
  });

  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        setWorkflowSteps(prev => {
          const newSteps = [...prev];
          const runningStep = newSteps.find(step => step.status === 'running');
          
          if (runningStep) {
            runningStep.progress += Math.random() * 15;
            if (runningStep.progress >= 100) {
              runningStep.status = 'completed';
              runningStep.progress = 100;
              runningStep.duration = `${Math.floor(Math.random() * 5) + 1}m ${Math.floor(Math.random() * 60)}s`;
              
              const nextStepIndex = newSteps.findIndex(step => step.id === runningStep.id) + 1;
              if (nextStepIndex < newSteps.length) {
                newSteps[nextStepIndex].status = 'running';
              } else {
                setIsRunning(false);
              }
            }
          } else {
            const firstPendingStep = newSteps.find(step => step.status === 'pending');
            if (firstPendingStep) {
              firstPendingStep.status = 'running';
            }
          }
          
          return newSteps;
        });
      }, 500);

      return () => clearInterval(interval);
    }
  }, [isRunning]);

  const startWorkflow = () => {
    if (!selectedDataset || !selectedTarget) return;
    
    setIsRunning(true);
    setWorkflowSteps(prev => prev.map(step => ({ 
      ...step, 
      status: 'pending' as const, 
      progress: 0,
      duration: undefined
    })));
  };

  const pauseWorkflow = () => {
    setIsRunning(false);
  };

  const resetWorkflow = () => {
    setIsRunning(false);
    setWorkflowSteps(prev => prev.map(step => ({ 
      ...step, 
      status: 'pending' as const, 
      progress: 0,
      duration: undefined
    })));
  };

  const getStepIcon = (status: WorkflowStep['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'running':
        return <Clock className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'failed':
        return <Target className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AutoML Workflow Configuration
          </CardTitle>
          <CardDescription>
            Configure and execute automated machine learning pipelines
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Dataset</label>
              <Select value={selectedDataset} onValueChange={setSelectedDataset}>
                <SelectTrigger>
                  <SelectValue placeholder="Select dataset" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer_churn">Customer Churn Dataset</SelectItem>
                  <SelectItem value="sales_forecast">Sales Forecast Dataset</SelectItem>
                  <SelectItem value="fraud_detection">Fraud Detection Dataset</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Target Variable</label>
              <Select value={selectedTarget} onValueChange={setSelectedTarget}>
                <SelectTrigger>
                  <SelectValue placeholder="Select target" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="churn">Churn</SelectItem>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="is_fraud">Is Fraud</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button 
              onClick={startWorkflow} 
              disabled={isRunning || !selectedDataset || !selectedTarget}
              className="flex items-center gap-2"
            >
              <Play className="h-4 w-4" />
              Start AutoML
            </Button>
            <Button 
              variant="outline" 
              onClick={pauseWorkflow} 
              disabled={!isRunning}
              className="flex items-center gap-2"
            >
              <Pause className="h-4 w-4" />
              Pause
            </Button>
            <Button 
              variant="outline" 
              onClick={resetWorkflow}
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              Advanced Settings
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Workflow Progress</CardTitle>
            <CardDescription>Real-time execution status</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {workflowSteps.map((step, index) => (
              <div key={step.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getStepIcon(step.status)}
                    <span className="text-sm font-medium">{step.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {step.duration && (
                      <span className="text-xs text-muted-foreground">{step.duration}</span>
                    )}
                    <Badge 
                      variant={step.status === 'completed' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {step.status}
                    </Badge>
                  </div>
                </div>
                <Progress value={step.progress} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Current Best Model
            </CardTitle>
            <CardDescription>Live performance metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">{currentResults.bestModel}</span>
              <Badge className="bg-green-100 text-green-800">
                <Zap className="h-3 w-3 mr-1" />
                Best Performer
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-muted-foreground">Accuracy</p>
                <p className="text-xl font-bold text-blue-600">
                  {(currentResults.accuracy * 100).toFixed(1)}%
                </p>
              </div>
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-muted-foreground">Precision</p>
                <p className="text-xl font-bold text-green-600">
                  {(currentResults.precision * 100).toFixed(1)}%
                </p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <p className="text-sm text-muted-foreground">Recall</p>
                <p className="text-xl font-bold text-purple-600">
                  {(currentResults.recall * 100).toFixed(1)}%
                </p>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded-lg">
                <p className="text-sm text-muted-foreground">F1-Score</p>
                <p className="text-xl font-bold text-orange-600">
                  {(currentResults.f1Score * 100).toFixed(1)}%
                </p>
              </div>
            </div>

            <div className="pt-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">AUC-ROC</span>
                <span className="font-semibold">{currentResults.auc.toFixed(3)}</span>
              </div>
              <Progress value={currentResults.auc * 100} className="mt-1" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="algorithms" className="space-y-4">
        <TabsList>
          <TabsTrigger value="algorithms">Algorithm Selection</TabsTrigger>
          <TabsTrigger value="features">Feature Engineering</TabsTrigger>
          <TabsTrigger value="tuning">Hyperparameter Tuning</TabsTrigger>
        </TabsList>

        <TabsContent value="algorithms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Algorithm Candidates</CardTitle>
              <CardDescription>Automatically selected algorithms for your use case</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {['Random Forest', 'XGBoost', 'Neural Network', 'SVM', 'Logistic Regression', 'LightGBM'].map((algorithm) => (
                  <div key={algorithm} className="p-3 border rounded-lg text-center">
                    <h4 className="font-medium">{algorithm}</h4>
                    <p className="text-sm text-muted-foreground mt-1">
                      {Math.random() > 0.5 ? 'Training' : 'Queued'}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Automated Feature Engineering</CardTitle>
              <CardDescription>Generated features and transformations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  'Polynomial features (degree 2)',
                  'Log transformations',
                  'One-hot encoding',
                  'Target encoding',
                  'Feature interactions',
                  'Temporal features'
                ].map((feature, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">{feature}</span>
                    <Badge variant="outline">Applied</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tuning" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Hyperparameter Optimization</CardTitle>
              <CardDescription>Bayesian optimization results</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium mb-2">Best Parameters</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span>Learning Rate:</span>
                        <span className="font-mono">0.0847</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Max Depth:</span>
                        <span className="font-mono">7</span>
                      </div>
                      <div className="flex justify-between">
                        <span>N Estimators:</span>
                        <span className="font-mono">342</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">Optimization Progress</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Trials completed:</span>
                        <span>127/200</span>
                      </div>
                      <Progress value={63.5} />
                      <p className="text-xs text-muted-foreground">
                        Best score: 0.942 (trial #89)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}