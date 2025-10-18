import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Upload, 
  Database, 
  FileText, 
  Image, 
  BarChart3, 
  CheckCircle, 
  AlertTriangle,
  Info
} from 'lucide-react';
import { AutoMLEngine, Dataset } from '@/lib/automl-engine';

export default function DataIngestion() {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = useCallback(() => {
    setIsUploading(true);
    setUploadProgress(0);

    // Simulate file upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          
          // Add new dataset
          const newDataset = AutoMLEngine.generateMockDataset();
          setDatasets(prev => [newDataset, ...prev]);
          
          return 100;
        }
        return prev + Math.random() * 20;
      });
    }, 200);
  }, []);

  const getDataTypeIcon = (type: Dataset['type']) => {
    switch (type) {
      case 'structured':
        return <BarChart3 className="h-4 w-4" />;
      case 'text':
        return <FileText className="h-4 w-4" />;
      case 'image':
        return <Image className="h-4 w-4" />;
      case 'multimodal':
        return <Database className="h-4 w-4" />;
      default:
        return <Database className="h-4 w-4" />;
    }
  };

  const getQualityIcon = (quality: Dataset['quality']) => {
    switch (quality) {
      case 'excellent':
      case 'good':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'fair':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'poor':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Data Ingestion & Validation</h2>
          <p className="text-muted-foreground">
            Upload, validate, and profile your datasets for AutoML workflows
          </p>
        </div>
        <Button onClick={handleFileUpload} disabled={isUploading}>
          <Upload className="h-4 w-4 mr-2" />
          {isUploading ? 'Uploading...' : 'Upload Dataset'}
        </Button>
      </div>

      {isUploading && (
        <Card>
          <CardHeader>
            <CardTitle>Uploading Dataset</CardTitle>
            <CardDescription>Processing and validating your data...</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={uploadProgress} className="w-full" />
            <p className="text-sm text-muted-foreground mt-2">
              {uploadProgress < 30 && "Uploading file..."}
              {uploadProgress >= 30 && uploadProgress < 60 && "Validating schema..."}
              {uploadProgress >= 60 && uploadProgress < 90 && "Running quality checks..."}
              {uploadProgress >= 90 && "Finalizing dataset..."}
            </p>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="datasets" className="space-y-4">
        <TabsList>
          <TabsTrigger value="datasets">Datasets</TabsTrigger>
          <TabsTrigger value="validation">Validation Rules</TabsTrigger>
          <TabsTrigger value="profiling">Data Profiling</TabsTrigger>
        </TabsList>

        <TabsContent value="datasets" className="space-y-4">
          {datasets.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Database className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No datasets uploaded yet</h3>
                <p className="text-muted-foreground mb-4">
                  Upload your first dataset to get started with AutoML workflows
                </p>
                <Button onClick={handleFileUpload}>
                  <Upload className="h-4 w-4 mr-2" />
                  Upload Dataset
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {datasets.map((dataset) => (
                <Card key={dataset.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {getDataTypeIcon(dataset.type)}
                        {dataset.name}
                      </CardTitle>
                      {getQualityIcon(dataset.quality)}
                    </div>
                    <CardDescription>
                      {dataset.type.charAt(0).toUpperCase() + dataset.type.slice(1)} data
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>
                        <p className="text-muted-foreground">Size</p>
                        <p className="font-medium">{dataset.size.toLocaleString()} rows</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Features</p>
                        <p className="font-medium">{dataset.features}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant={dataset.quality === 'excellent' || dataset.quality === 'good' ? 'default' : 'secondary'}>
                        {dataset.quality} quality
                      </Badge>
                      {dataset.target && (
                        <Badge variant="outline">
                          Target: {dataset.target}
                        </Badge>
                      )}
                    </div>

                    <div className="pt-2">
                      <Button variant="outline" size="sm" className="w-full">
                        View Details
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="validation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Quality Gates</CardTitle>
              <CardDescription>
                Automated validation rules powered by Great Expectations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Schema Validation
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Column types match expectations</li>
                    <li>• Required columns present</li>
                    <li>• No unexpected columns</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-semibold flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    Data Quality
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Missing value thresholds</li>
                    <li>• Outlier detection</li>
                    <li>• Distribution checks</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="profiling" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Profiling Results</CardTitle>
              <CardDescription>
                Statistical analysis and distribution insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <h4 className="font-semibold text-blue-800">Completeness</h4>
                  <p className="text-2xl font-bold text-blue-600">94.2%</p>
                  <p className="text-sm text-blue-600">Non-null values</p>
                </div>
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-800">Uniqueness</h4>
                  <p className="text-2xl font-bold text-green-600">87.5%</p>
                  <p className="text-sm text-green-600">Unique records</p>
                </div>
                <div className="text-center p-4 bg-purple-50 rounded-lg">
                  <h4 className="font-semibold text-purple-800">Validity</h4>
                  <p className="text-2xl font-bold text-purple-600">96.8%</p>
                  <p className="text-sm text-purple-600">Valid formats</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}