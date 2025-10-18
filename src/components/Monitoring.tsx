import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  AlertTriangle, 
  TrendingDown, 
  TrendingUp, 
  Eye, 
  Bell, 
  BarChart3,
  Zap,
  Shield,
  Clock,
  CheckCircle
} from 'lucide-react';
import { AutoMLEngine, MonitoringAlert } from '@/lib/automl-engine';

export default function Monitoring() {
  const [alerts, setAlerts] = useState<MonitoringAlert[]>([]);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  useEffect(() => {
    // Generate mock alerts
    const mockAlerts = Array.from({ length: 8 }, () => 
      AutoMLEngine.generateMockAlert('model_123')
    );
    setAlerts(mockAlerts);
  }, []);

  const activeAlerts = alerts.filter(alert => !alert.resolved);
  const criticalAlerts = activeAlerts.filter(alert => alert.severity === 'critical');

  const modelMetrics = {
    accuracy: { current: 0.942, baseline: 0.945, trend: 'down' },
    latency: { current: 45.2, baseline: 42.1, trend: 'up' },
    throughput: { current: 1250, baseline: 1180, trend: 'up' },
    errorRate: { current: 0.8, baseline: 0.5, trend: 'up' }
  };

  const driftMetrics = {
    featureDrift: 0.15,
    labelDrift: 0.08,
    conceptDrift: 0.12,
    dataDrift: 0.11
  };

  const getAlertIcon = (type: MonitoringAlert['type']) => {
    switch (type) {
      case 'drift':
        return <TrendingDown className="h-4 w-4" />;
      case 'performance':
        return <BarChart3 className="h-4 w-4" />;
      case 'bias':
        return <Shield className="h-4 w-4" />;
      case 'anomaly':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Activity className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity: MonitoringAlert['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string) => {
    return trend === 'up' ? 
      <TrendingUp className="h-4 w-4 text-red-600" /> : 
      <TrendingDown className="h-4 w-4 text-green-600" />;
  };

  const resolveAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, resolved: true } : alert
    ));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Model Monitoring</h2>
          <p className="text-muted-foreground">
            Real-time performance tracking and drift detection
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Bell className="h-4 w-4 mr-2" />
            Alert Settings
          </Button>
          <Button>
            <Eye className="h-4 w-4 mr-2" />
            Live Dashboard
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Alerts</p>
                <p className="text-2xl font-bold text-red-600">{activeAlerts.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Critical Issues</p>
                <p className="text-2xl font-bold text-orange-600">{criticalAlerts.length}</p>
              </div>
              <Zap className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Models Monitored</p>
                <p className="text-2xl font-bold text-blue-600">8</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Uptime</p>
                <p className="text-2xl font-bold text-green-600">99.9%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="performance" className="space-y-4">
        <TabsList>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="drift">Drift Detection</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="observability">Observability</TabsTrigger>
        </TabsList>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Model Performance Metrics</CardTitle>
                <CardDescription>Real-time performance vs baseline</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(modelMetrics).map(([metric, data]) => (
                  <div key={metric} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">{metric.replace(/([A-Z])/g, ' $1')}</span>
                      <div className="flex items-center gap-2">
                        {getTrendIcon(data.trend)}
                        <span className="text-sm font-mono">
                          {typeof data.current === 'number' ? data.current.toFixed(metric === 'throughput' ? 0 : 1) : data.current}
                          {metric === 'accuracy' && '%'}
                          {metric === 'latency' && 'ms'}
                          {metric === 'errorRate' && '%'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span>Baseline: {data.baseline}</span>
                      <span className={data.trend === 'up' ? 'text-red-600' : 'text-green-600'}>
                        {Math.abs(((data.current - data.baseline) / data.baseline) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Trends</CardTitle>
                <CardDescription>Last 24 hours</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="h-32 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg flex items-center justify-center">
                    <p className="text-sm text-muted-foreground">Performance Chart Placeholder</p>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2 bg-green-50 rounded">
                      <p className="text-xs text-green-600">Peak RPS</p>
                      <p className="font-bold text-green-700">1,847</p>
                    </div>
                    <div className="p-2 bg-blue-50 rounded">
                      <p className="text-xs text-blue-600">Avg Latency</p>
                      <p className="font-bold text-blue-700">42ms</p>
                    </div>
                    <div className="p-2 bg-purple-50 rounded">
                      <p className="text-xs text-purple-600">Requests</p>
                      <p className="font-bold text-purple-700">2.4M</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="drift" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Drift Analysis</CardTitle>
                <CardDescription>Statistical drift detection using Evidently</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(driftMetrics).map(([type, value]) => (
                  <div key={type} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium capitalize">
                        {type.replace(/([A-Z])/g, ' $1')}
                      </span>
                      <Badge 
                        variant={value > 0.2 ? 'destructive' : value > 0.1 ? 'secondary' : 'default'}
                        className="text-xs"
                      >
                        {(value * 100).toFixed(1)}%
                      </Badge>
                    </div>
                    <Progress 
                      value={value * 100} 
                      className={`h-2 ${value > 0.2 ? 'bg-red-100' : value > 0.1 ? 'bg-yellow-100' : 'bg-green-100'}`}
                    />
                    <p className="text-xs text-muted-foreground">
                      {value > 0.2 ? 'High drift detected' : value > 0.1 ? 'Moderate drift' : 'Stable'}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Feature Drift Heatmap</CardTitle>
                <CardDescription>Individual feature drift scores</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-2">
                  {Array.from({ length: 16 }, (_, i) => (
                    <div
                      key={i}
                      className={`aspect-square rounded text-xs flex items-center justify-center text-white font-medium ${
                        Math.random() > 0.7 ? 'bg-red-500' : 
                        Math.random() > 0.4 ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                    >
                      F{i + 1}
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-4 text-xs">
                  <span className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-green-500 rounded"></div>
                    Stable
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-yellow-500 rounded"></div>
                    Moderate
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-3 h-3 bg-red-500 rounded"></div>
                    High Drift
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Active Alerts</h3>
            <Button variant="outline" size="sm">
              Mark All as Read
            </Button>
          </div>

          <div className="space-y-3">
            {activeAlerts.map((alert) => (
              <Card key={alert.id} className={`border-l-4 ${getSeverityColor(alert.severity)}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      {getAlertIcon(alert.type)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{alert.type.charAt(0).toUpperCase() + alert.type.slice(1)} Alert</h4>
                          <Badge variant="outline" className={getSeverityColor(alert.severity)}>
                            {alert.severity}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{alert.message}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {alert.timestamp.toLocaleString()}
                          </span>
                          <span>Model: CustomerChurn_v2.1</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => resolveAlert(alert.id)}
                      >
                        Resolve
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {activeAlerts.length === 0 && (
            <Card>
              <CardContent className="p-8 text-center">
                <CheckCircle className="h-12 w-12 mx-auto text-green-600 mb-4" />
                <h3 className="text-lg font-semibold mb-2">All Clear!</h3>
                <p className="text-muted-foreground">No active alerts at the moment.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="observability" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>LLM Observability</CardTitle>
                <CardDescription>Prompt evaluation and response quality</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Avg Response Time</p>
                    <p className="text-xl font-bold text-blue-600">1.2s</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                    <p className="text-xl font-bold text-green-600">98.7%</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Prompt Quality Score</span>
                    <span className="font-medium">8.4/10</span>
                  </div>
                  <Progress value={84} className="h-2" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Health</CardTitle>
                <CardDescription>Infrastructure and service status</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { service: 'Model Serving', status: 'healthy', uptime: '99.9%' },
                  { service: 'Feature Store', status: 'healthy', uptime: '99.8%' },
                  { service: 'Monitoring', status: 'healthy', uptime: '100%' },
                  { service: 'Registry', status: 'degraded', uptime: '97.2%' }
                ].map((service, index) => (
                  <div key={index} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${
                        service.status === 'healthy' ? 'bg-green-500' : 'bg-yellow-500'
                      }`}></div>
                      <span className="text-sm font-medium">{service.service}</span>
                    </div>
                    <div className="text-right">
                      <Badge variant={service.status === 'healthy' ? 'default' : 'secondary'}>
                        {service.status}
                      </Badge>
                      <p className="text-xs text-muted-foreground mt-1">{service.uptime}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}