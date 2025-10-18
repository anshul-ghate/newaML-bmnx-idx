import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Package, 
  ArrowUp, 
  ArrowDown, 
  GitBranch, 
  Shield, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Download,
  Upload,
  Eye,
  Play,
  Pause
} from 'lucide-react';
import { AutoMLEngine, Model, getStatusColor, getRiskColor } from '@/lib/automl-engine';

export default function ModelRegistry() {
  const [models, setModels] = useState<Model[]>([]);
  const [selectedModel, setSelectedModel] = useState<Model | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Generate mock models
    const mockModels = Array.from({ length: 15 }, () => 
      AutoMLEngine.generateMockModel('experiment_123')
    );
    setModels(mockModels);
  }, []);

  const filteredModels = models.filter(model =>
    model.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    model.version.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const modelsByStatus = {
    production: models.filter(m => m.status === 'production'),
    staging: models.filter(m => m.status === 'staging'),
    development: models.filter(m => m.status === 'development'),
    archived: models.filter(m => m.status === 'archived')
  };

  const promoteModel = (modelId: string, newStatus: Model['status']) => {
    setModels(prev => prev.map(model => 
      model.id === modelId 
        ? { ...model, status: newStatus, deployedAt: newStatus === 'production' ? new Date() : model.deployedAt }
        : model
    ));
  };

  const getComplianceIcon = (compliant: boolean) => {
    return compliant ? 
      <CheckCircle className="h-4 w-4 text-green-600" /> : 
      <AlertTriangle className="h-4 w-4 text-red-600" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Model Registry</h2>
          <p className="text-muted-foreground">
            Manage model versions, lifecycle, and deployments
          </p>
        </div>
        <Button>
          <Upload className="h-4 w-4 mr-2" />
          Register Model
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Production</p>
                <p className="text-2xl font-bold text-green-600">{modelsByStatus.production.length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Staging</p>
                <p className="text-2xl font-bold text-blue-600">{modelsByStatus.staging.length}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Development</p>
                <p className="text-2xl font-bold text-yellow-600">{modelsByStatus.development.length}</p>
              </div>
              <GitBranch className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Models</p>
                <p className="text-2xl font-bold">{models.length}</p>
              </div>
              <Package className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Models</TabsTrigger>
          <TabsTrigger value="production">Production</TabsTrigger>
          <TabsTrigger value="staging">Staging</TabsTrigger>
          <TabsTrigger value="governance">Governance</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <div className="flex items-center gap-4">
            <Input
              placeholder="Search models..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>

          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Model</TableHead>
                    <TableHead>Version</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Risk Level</TableHead>
                    <TableHead>Accuracy</TableHead>
                    <TableHead>Deployed</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredModels.map((model) => (
                    <TableRow key={model.id}>
                      <TableCell className="font-medium">{model.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{model.version}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={model.status === 'production' ? 'default' : 'secondary'}
                          className={getStatusColor(model.status)}
                        >
                          {model.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline"
                          className={getRiskColor(model.riskLevel)}
                        >
                          {model.riskLevel}
                        </Badge>
                      </TableCell>
                      <TableCell>{(model.metrics.accuracy * 100).toFixed(1)}%</TableCell>
                      <TableCell>
                        {model.deployedAt ? model.deployedAt.toLocaleDateString() : 'Not deployed'}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => setSelectedModel(model)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>Model Details: {model.name}</DialogTitle>
                                <DialogDescription>
                                  Version {model.version} - {model.status}
                                </DialogDescription>
                              </DialogHeader>
                              {selectedModel && (
                                <div className="space-y-6">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <h4 className="font-semibold mb-2">Performance Metrics</h4>
                                      <div className="space-y-1 text-sm">
                                        <div className="flex justify-between">
                                          <span>Accuracy:</span>
                                          <span>{(selectedModel.metrics.accuracy * 100).toFixed(1)}%</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Latency:</span>
                                          <span>{selectedModel.metrics.latency_ms?.toFixed(1)}ms</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Throughput:</span>
                                          <span>{selectedModel.metrics.throughput_rps?.toFixed(0)} RPS</span>
                                        </div>
                                      </div>
                                    </div>
                                    <div>
                                      <h4 className="font-semibold mb-2">Compliance Status</h4>
                                      <div className="space-y-1">
                                        <div className="flex items-center justify-between">
                                          <span className="text-sm">NIST AI RMF:</span>
                                          {getComplianceIcon(selectedModel.compliance.nistAiRmf)}
                                        </div>
                                        <div className="flex items-center justify-between">
                                          <span className="text-sm">EU AI Act:</span>
                                          {getComplianceIcon(selectedModel.compliance.euAiAct)}
                                        </div>
                                        <div className="flex items-center justify-between">
                                          <span className="text-sm">ISO 42001:</span>
                                          {getComplianceIcon(selectedModel.compliance.iso42001)}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="flex gap-2">
                                    {selectedModel.status !== 'production' && (
                                      <Button 
                                        size="sm"
                                        onClick={() => promoteModel(selectedModel.id, 'production')}
                                      >
                                        <ArrowUp className="h-4 w-4 mr-1" />
                                        Promote to Production
                                      </Button>
                                    )}
                                    {selectedModel.status === 'production' && (
                                      <Button 
                                        variant="outline"
                                        size="sm"
                                        onClick={() => promoteModel(selectedModel.id, 'staging')}
                                      >
                                        <ArrowDown className="h-4 w-4 mr-1" />
                                        Demote to Staging
                                      </Button>
                                    )}
                                    <Button variant="outline" size="sm">
                                      <Download className="h-4 w-4 mr-1" />
                                      Download
                                    </Button>
                                  </div>
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>
                          
                          {model.status === 'staging' && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => promoteModel(model.id, 'production')}
                            >
                              <ArrowUp className="h-4 w-4" />
                            </Button>
                          )}
                          {model.status === 'production' && (
                            <Button variant="ghost" size="sm">
                              <Pause className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="production" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {modelsByStatus.production.map((model) => (
              <Card key={model.id} className="border-green-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <Badge className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Live
                    </Badge>
                  </div>
                  <CardDescription>Version {model.version}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Accuracy</p>
                      <p className="font-medium">{(model.metrics.accuracy * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Latency</p>
                      <p className="font-medium">{model.metrics.latency_ms?.toFixed(1)}ms</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className={getRiskColor(model.riskLevel)}>
                      {model.riskLevel} risk
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      Deployed {model.deployedAt?.toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Eye className="h-4 w-4 mr-1" />
                      Monitor
                    </Button>
                    <Button variant="outline" size="sm">
                      <Pause className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="staging" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {modelsByStatus.staging.map((model) => (
              <Card key={model.id} className="border-blue-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <Badge className="bg-blue-100 text-blue-800">
                      <Clock className="h-3 w-3 mr-1" />
                      Staging
                    </Badge>
                  </div>
                  <CardDescription>Version {model.version}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <p className="text-muted-foreground">Accuracy</p>
                      <p className="font-medium">{(model.metrics.accuracy * 100).toFixed(1)}%</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Risk Level</p>
                      <p className="font-medium capitalize">{model.riskLevel}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      className="flex-1"
                      onClick={() => promoteModel(model.id, 'production')}
                    >
                      <ArrowUp className="h-4 w-4 mr-1" />
                      Promote
                    </Button>
                    <Button variant="outline" size="sm">
                      <Play className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="governance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Compliance Dashboard
              </CardTitle>
              <CardDescription>
                Model governance and regulatory compliance status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-800">NIST AI RMF</h4>
                  <p className="text-2xl font-bold text-green-600">
                    {Math.round((models.filter(m => m.compliance.nistAiRmf).length / models.length) * 100)}%
                  </p>
                  <p className="text-sm text-green-600">Compliant</p>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-800">EU AI Act</h4>
                  <p className="text-2xl font-bold text-blue-600">
                    {Math.round((models.filter(m => m.compliance.euAiAct).length / models.length) * 100)}%
                  </p>
                  <p className="text-sm text-blue-600">Compliant</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-800">ISO 42001</h4>
                  <p className="text-2xl font-bold text-purple-600">
                    {Math.round((models.filter(m => m.compliance.iso42001).length / models.length) * 100)}%
                  </p>
                  <p className="text-sm text-purple-600">Compliant</p>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Risk Assessment Summary</h4>
                <div className="space-y-2">
                  {['low', 'medium', 'high'].map((risk) => (
                    <div key={risk} className="flex items-center justify-between p-3 border rounded">
                      <span className="capitalize font-medium">{risk} Risk Models</span>
                      <div className="flex items-center gap-2">
                        <span className={getRiskColor(risk)}>
                          {models.filter(m => m.riskLevel === risk).length} models
                        </span>
                        <Badge variant="outline" className={getRiskColor(risk)}>
                          {Math.round((models.filter(m => m.riskLevel === risk).length / models.length) * 100)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}