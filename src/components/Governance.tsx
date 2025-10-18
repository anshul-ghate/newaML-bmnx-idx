import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Shield, 
  FileText, 
  Users, 
  AlertTriangle, 
  CheckCircle, 
  Eye, 
  Download,
  Scale,
  Globe,
  BookOpen,
  Gavel
} from 'lucide-react';

export default function Governance() {
  const [selectedFramework, setSelectedFramework] = useState('nist');

  const complianceFrameworks = {
    nist: {
      name: 'NIST AI RMF',
      description: 'AI Risk Management Framework',
      compliance: 87,
      requirements: [
        { id: 'map', name: 'Map AI Risks', status: 'completed', description: 'Identify and categorize AI risks' },
        { id: 'measure', name: 'Measure Impact', status: 'completed', description: 'Quantify risk impacts and likelihood' },
        { id: 'manage', name: 'Manage Risks', status: 'in-progress', description: 'Implement risk mitigation strategies' },
        { id: 'govern', name: 'Govern AI Systems', status: 'pending', description: 'Establish governance structures' }
      ]
    },
    eu: {
      name: 'EU AI Act',
      description: 'European Union AI Regulation',
      compliance: 72,
      requirements: [
        { id: 'risk-assessment', name: 'Risk Assessment', status: 'completed', description: 'Conduct comprehensive risk evaluation' },
        { id: 'documentation', name: 'Documentation', status: 'in-progress', description: 'Maintain detailed system documentation' },
        { id: 'human-oversight', name: 'Human Oversight', status: 'completed', description: 'Ensure human supervision capabilities' },
        { id: 'monitoring', name: 'Post-Market Monitoring', status: 'in-progress', description: 'Continuous monitoring and reporting' }
      ]
    },
    iso: {
      name: 'ISO/IEC 42001',
      description: 'AI Management Systems',
      compliance: 94,
      requirements: [
        { id: 'policy', name: 'AI Policy', status: 'completed', description: 'Establish AI governance policy' },
        { id: 'objectives', name: 'AI Objectives', status: 'completed', description: 'Define measurable AI objectives' },
        { id: 'risk-management', name: 'Risk Management', status: 'completed', description: 'Systematic risk management process' },
        { id: 'improvement', name: 'Continuous Improvement', status: 'completed', description: 'Regular assessment and improvement' }
      ]
    }
  };

  const riskAssessments = [
    { 
      model: 'CustomerChurn_v2.1', 
      riskLevel: 'medium', 
      category: 'High-Risk AI System',
      lastAssessed: '2024-01-15',
      nextReview: '2024-04-15',
      issues: 2
    },
    { 
      model: 'FraudDetection_v1.3', 
      riskLevel: 'high', 
      category: 'High-Risk AI System',
      lastAssessed: '2024-01-10',
      nextReview: '2024-02-10',
      issues: 5
    },
    { 
      model: 'RecommendationEngine_v3.0', 
      riskLevel: 'low', 
      category: 'Limited Risk AI System',
      lastAssessed: '2024-01-20',
      nextReview: '2024-07-20',
      issues: 0
    }
  ];

  const auditTrail = [
    { timestamp: '2024-01-20 14:30', user: 'john.doe@company.com', action: 'Model promoted to production', model: 'CustomerChurn_v2.1' },
    { timestamp: '2024-01-20 10:15', user: 'jane.smith@company.com', action: 'Risk assessment completed', model: 'FraudDetection_v1.3' },
    { timestamp: '2024-01-19 16:45', user: 'admin@company.com', action: 'Compliance report generated', model: 'All Models' },
    { timestamp: '2024-01-19 09:20', user: 'mike.wilson@company.com', action: 'Model documentation updated', model: 'RecommendationEngine_v3.0' }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in-progress':
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />;
      case 'pending':
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-600" />;
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Governance & Compliance</h2>
          <p className="text-muted-foreground">
            Risk management, regulatory compliance, and ethical AI practices
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button>
            <FileText className="h-4 w-4 mr-2" />
            Generate Audit
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Overall Compliance</p>
                <p className="text-2xl font-bold text-green-600">84%</p>
              </div>
              <Shield className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">High-Risk Models</p>
                <p className="text-2xl font-bold text-red-600">3</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Reviews</p>
                <p className="text-2xl font-bold text-yellow-600">7</p>
              </div>
              <Eye className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="frameworks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="frameworks">Compliance Frameworks</TabsTrigger>
          <TabsTrigger value="risk">Risk Assessment</TabsTrigger>
          <TabsTrigger value="documentation">Documentation</TabsTrigger>
          <TabsTrigger value="audit">Audit Trail</TabsTrigger>
        </TabsList>

        <TabsContent value="frameworks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-4">
              {Object.entries(complianceFrameworks).map(([key, framework]) => (
                <Card 
                  key={key}
                  className={`cursor-pointer transition-colors ${
                    selectedFramework === key ? 'border-blue-500 bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedFramework(key)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{framework.name}</CardTitle>
                      <Badge className={framework.compliance > 80 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                        {framework.compliance}%
                      </Badge>
                    </div>
                    <CardDescription>{framework.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Progress value={framework.compliance} className="h-2" />
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {selectedFramework === 'nist' && <Scale className="h-5 w-5" />}
                    {selectedFramework === 'eu' && <Globe className="h-5 w-5" />}
                    {selectedFramework === 'iso' && <BookOpen className="h-5 w-5" />}
                    {complianceFrameworks[selectedFramework as keyof typeof complianceFrameworks].name} Requirements
                  </CardTitle>
                  <CardDescription>
                    Detailed compliance requirements and status
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {complianceFrameworks[selectedFramework as keyof typeof complianceFrameworks].requirements.map((req) => (
                    <div key={req.id} className="flex items-start gap-3 p-3 border rounded-lg">
                      {getStatusIcon(req.status)}
                      <div className="flex-1">
                        <h4 className="font-medium">{req.name}</h4>
                        <p className="text-sm text-muted-foreground">{req.description}</p>
                        <Badge 
                          variant="outline" 
                          className={`mt-2 text-xs ${
                            req.status === 'completed' ? 'border-green-200 text-green-700' :
                            req.status === 'in-progress' ? 'border-yellow-200 text-yellow-700' :
                            'border-red-200 text-red-700'
                          }`}
                        >
                          {req.status.replace('-', ' ')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Risk Assessment Matrix
              </CardTitle>
              <CardDescription>
                Model risk categorization and assessment status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {riskAssessments.map((assessment, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div>
                        <h4 className="font-medium">{assessment.model}</h4>
                        <p className="text-sm text-muted-foreground">{assessment.category}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Badge className={getRiskColor(assessment.riskLevel)}>
                        {assessment.riskLevel} risk
                      </Badge>
                      <div className="text-right text-sm">
                        <p className="text-muted-foreground">Last assessed: {assessment.lastAssessed}</p>
                        <p className="text-muted-foreground">Next review: {assessment.nextReview}</p>
                      </div>
                      {assessment.issues > 0 && (
                        <Badge variant="destructive">
                          {assessment.issues} issues
                        </Badge>
                      )}
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Risk Distribution</CardTitle>
                <CardDescription>Models by risk level</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { level: 'High Risk', count: 1, color: 'bg-red-500' },
                    { level: 'Medium Risk', count: 1, color: 'bg-yellow-500' },
                    { level: 'Low Risk', count: 1, color: 'bg-green-500' }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${item.color}`}></div>
                        <span className="text-sm">{item.level}</span>
                      </div>
                      <span className="font-medium">{item.count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mitigation Actions</CardTitle>
                <CardDescription>Required risk mitigation steps</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    'Update bias detection algorithms',
                    'Implement additional monitoring',
                    'Enhance human oversight controls',
                    'Review data privacy measures'
                  ].map((action, index) => (
                    <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <span className="text-sm">{action}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="documentation" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { title: 'Model Cards', description: 'Standardized model documentation', status: 'complete', count: 8 },
              { title: 'Risk Assessments', description: 'Detailed risk analysis reports', status: 'partial', count: 5 },
              { title: 'Data Sheets', description: 'Dataset documentation and lineage', status: 'complete', count: 12 },
              { title: 'Ethical Reviews', description: 'Ethics committee evaluations', status: 'pending', count: 3 },
              { title: 'Impact Assessments', description: 'Algorithmic impact assessments', status: 'complete', count: 6 },
              { title: 'Audit Reports', description: 'External audit documentation', status: 'partial', count: 2 }
            ].map((doc, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{doc.title}</CardTitle>
                    <Badge 
                      variant={doc.status === 'complete' ? 'default' : 'secondary'}
                      className={
                        doc.status === 'complete' ? 'bg-green-100 text-green-800' :
                        doc.status === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }
                    >
                      {doc.count} docs
                    </Badge>
                  </div>
                  <CardDescription>{doc.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="outline" size="sm" className="w-full">
                    <FileText className="h-4 w-4 mr-2" />
                    View Documents
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gavel className="h-5 w-5" />
                Audit Trail
              </CardTitle>
              <CardDescription>
                Complete record of governance actions and decisions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {auditTrail.map((entry, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 border-l-2 border-blue-200 bg-blue-50/30">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-sm">{entry.action}</h4>
                        <span className="text-xs text-muted-foreground">{entry.timestamp}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        by {entry.user} • {entry.model}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <Button variant="outline" size="sm">
                  Load More Entries
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}