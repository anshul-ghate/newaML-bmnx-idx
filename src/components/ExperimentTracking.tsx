import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Search, 
  Filter, 
  TrendingUp, 
  GitBranch, 
  Clock, 
  Award, 
  BarChart3,
  Eye,
  Download,
  Play
} from 'lucide-react';
import { AutoMLEngine, Experiment, formatMetric, getStatusColor } from '@/lib/automl-engine';

export default function ExperimentTracking() {
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExperiment, setSelectedExperiment] = useState<Experiment | null>(null);

  useEffect(() => {
    // Generate mock experiments
    const mockExperiments = Array.from({ length: 12 }, () => 
      AutoMLEngine.generateMockExperiment('dataset_123')
    );
    setExperiments(mockExperiments);
  }, []);

  const filteredExperiments = experiments.filter(exp =>
    exp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    exp.algorithm.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const topExperiments = experiments
    .filter(exp => exp.status === 'completed')
    .sort((a, b) => (b.metrics.accuracy || 0) - (a.metrics.accuracy || 0))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Experiment Tracking</h2>
          <p className="text-muted-foreground">
            Track, compare, and manage your ML experiments
          </p>
        </div>
        <Button>
          <Play className="h-4 w-4 mr-2" />
          New Experiment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Experiments</p>
                <p className="text-2xl font-bold">{experiments.length}</p>
              </div>
              <GitBranch className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Running</p>
                <p className="text-2xl font-bold text-blue-600">
                  {experiments.filter(e => e.status === 'running').length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Completed</p>
                <p className="text-2xl font-bold text-green-600">
                  {experiments.filter(e => e.status === 'completed').length}
                </p>
              </div>
              <Award className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Best Accuracy</p>
                <p className="text-2xl font-bold text-purple-600">
                  {formatMetric(Math.max(...experiments.map(e => e.metrics.accuracy || 0)), 1)}%
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="leaderboard" className="space-y-4">
        <TabsList>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="experiments">All Experiments</TabsTrigger>
          <TabsTrigger value="comparison">Model Comparison</TabsTrigger>
        </TabsList>

        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="h-5 w-5" />
                Top Performing Models
              </CardTitle>
              <CardDescription>
                Best models ranked by accuracy
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topExperiments.map((experiment, index) => (
                  <div key={experiment.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-semibold">{experiment.name}</h4>
                        <p className="text-sm text-muted-foreground">{experiment.algorithm}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">{formatMetric(experiment.metrics.accuracy * 100, 1)}%</p>
                      <p className="text-sm text-muted-foreground">Accuracy</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experiments" className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search experiments..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button variant="outline">
              <Filter className="h-4 w-4 mr-2" />
              Filter
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Experiment</TableHead>
                    <TableHead>Algorithm</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Accuracy</TableHead>
                    <TableHead>F1-Score</TableHead>
                    <TableHead>Started</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredExperiments.map((experiment) => (
                    <TableRow key={experiment.id}>
                      <TableCell className="font-medium">{experiment.name}</TableCell>
                      <TableCell>{experiment.algorithm}</TableCell>
                      <TableCell>
                        <Badge 
                          variant={experiment.status === 'completed' ? 'default' : 'secondary'}
                          className={getStatusColor(experiment.status)}
                        >
                          {experiment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatMetric(experiment.metrics.accuracy * 100, 1)}%</TableCell>
                      <TableCell>{formatMetric(experiment.metrics.f1_score * 100, 1)}%</TableCell>
                      <TableCell>{experiment.startTime.toLocaleDateString()}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => setSelectedExperiment(experiment)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="comparison" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Model Performance Comparison
              </CardTitle>
              <CardDescription>
                Compare metrics across different algorithms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {['accuracy', 'precision', 'recall', 'f1_score'].map((metric) => (
                  <div key={metric} className="space-y-2">
                    <h4 className="font-medium capitalize">{metric.replace('_', ' ')}</h4>
                    <div className="space-y-2">
                      {topExperiments.slice(0, 3).map((experiment, index) => (
                        <div key={experiment.id} className="flex items-center gap-4">
                          <div className="w-32 text-sm">{experiment.algorithm}</div>
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${(experiment.metrics[metric as keyof typeof experiment.metrics] || 0) * 100}%` }}
                            />
                          </div>
                          <div className="w-16 text-sm font-medium text-right">
                            {formatMetric((experiment.metrics[metric as keyof typeof experiment.metrics] || 0) * 100, 1)}%
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {selectedExperiment && (
        <Card>
          <CardHeader>
            <CardTitle>Experiment Details: {selectedExperiment.name}</CardTitle>
            <CardDescription>
              Comprehensive metrics and explainability results
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Performance Metrics</h4>
                <div className="space-y-2">
                  {Object.entries(selectedExperiment.metrics).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="capitalize">{key.replace('_', ' ')}:</span>
                      <span className="font-medium">{formatMetric(value)}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Hyperparameters</h4>
                <div className="space-y-2">
                  {Object.entries(selectedExperiment.hyperparameters).map(([key, value]) => (
                    <div key={key} className="flex justify-between">
                      <span className="capitalize">{key.replace('_', ' ')}:</span>
                      <span className="font-mono text-sm">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-semibold mb-3">Feature Importance</h4>
              <div className="space-y-2">
                {selectedExperiment.explainability.featureImportance.map((feature, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className="w-24 text-sm">{feature.feature}</div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full"
                        style={{ width: `${feature.importance * 100}%` }}
                      />
                    </div>
                    <div className="w-16 text-sm text-right">{formatMetric(feature.importance)}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                View SHAP Analysis
              </Button>
              <Button variant="outline" size="sm">
                LIME Explanations
              </Button>
              <Button variant="outline" size="sm">
                Export Results
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}