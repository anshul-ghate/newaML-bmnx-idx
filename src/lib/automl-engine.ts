export interface Dataset {
  id: string;
  name: string;
  type: 'structured' | 'text' | 'image' | 'multimodal';
  size: number;
  features: number;
  target?: string;
  uploadedAt: Date;
  quality: 'excellent' | 'good' | 'fair' | 'poor';
  schema: Record<string, string>;
}

export interface Experiment {
  id: string;
  name: string;
  datasetId: string;
  status: 'running' | 'completed' | 'failed' | 'queued';
  algorithm: string;
  metrics: Record<string, number>;
  startTime: Date;
  endTime?: Date;
  hyperparameters: Record<string, string | number>;
  explainability: {
    featureImportance: Array<{ feature: string; importance: number }>;
    shap: boolean;
    lime: boolean;
  };
}

export interface Model {
  id: string;
  name: string;
  experimentId: string;
  version: string;
  status: 'development' | 'staging' | 'production' | 'archived';
  metrics: Record<string, number>;
  deployedAt?: Date;
  approvedBy?: string;
  riskLevel: 'low' | 'medium' | 'high';
  compliance: {
    nistAiRmf: boolean;
    euAiAct: boolean;
    iso42001: boolean;
  };
}

export interface MonitoringAlert {
  id: string;
  modelId: string;
  type: 'drift' | 'performance' | 'bias' | 'anomaly';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: Date;
  resolved: boolean;
}

export interface AgentMessage {
  id: string;
  type: 'user' | 'agent';
  content: string;
  timestamp: Date;
  context?: {
    experimentId?: string;
    modelId?: string;
    suggestion?: string;
  };
}

export class AutoMLEngine {
  static generateMockDataset(): Dataset {
    const types: Dataset['type'][] = ['structured', 'text', 'image', 'multimodal'];
    const qualities: Dataset['quality'][] = ['excellent', 'good', 'fair', 'poor'];
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      name: `Dataset_${Math.random().toString(36).substr(2, 5)}`,
      type: types[Math.floor(Math.random() * types.length)],
      size: Math.floor(Math.random() * 100000) + 1000,
      features: Math.floor(Math.random() * 50) + 5,
      target: Math.random() > 0.3 ? 'target_variable' : undefined,
      uploadedAt: new Date(),
      quality: qualities[Math.floor(Math.random() * qualities.length)],
      schema: {
        'feature_1': 'numeric',
        'feature_2': 'categorical',
        'feature_3': 'text',
        'target_variable': 'binary'
      }
    };
  }

  static generateMockExperiment(datasetId: string): Experiment {
    const algorithms = ['Random Forest', 'XGBoost', 'Neural Network', 'SVM', 'Logistic Regression'];
    const statuses: Experiment['status'][] = ['running', 'completed', 'failed', 'queued'];
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      name: `Experiment_${Math.random().toString(36).substr(2, 5)}`,
      datasetId,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      algorithm: algorithms[Math.floor(Math.random() * algorithms.length)],
      metrics: {
        accuracy: Math.random() * 0.3 + 0.7,
        precision: Math.random() * 0.3 + 0.7,
        recall: Math.random() * 0.3 + 0.7,
        f1_score: Math.random() * 0.3 + 0.7,
        auc_roc: Math.random() * 0.3 + 0.7
      },
      startTime: new Date(Date.now() - Math.random() * 86400000),
      endTime: Math.random() > 0.3 ? new Date() : undefined,
      hyperparameters: {
        learning_rate: Math.random() * 0.1 + 0.001,
        max_depth: Math.floor(Math.random() * 10) + 3,
        n_estimators: Math.floor(Math.random() * 500) + 100
      },
      explainability: {
        featureImportance: [
          { feature: 'feature_1', importance: Math.random() },
          { feature: 'feature_2', importance: Math.random() },
          { feature: 'feature_3', importance: Math.random() }
        ],
        shap: Math.random() > 0.5,
        lime: Math.random() > 0.5
      }
    };
  }

  static generateMockModel(experimentId: string): Model {
    const statuses: Model['status'][] = ['development', 'staging', 'production', 'archived'];
    const riskLevels: Model['riskLevel'][] = ['low', 'medium', 'high'];
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      name: `Model_${Math.random().toString(36).substr(2, 5)}`,
      experimentId,
      version: `v${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 10)}`,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      metrics: {
        accuracy: Math.random() * 0.3 + 0.7,
        latency_ms: Math.random() * 100 + 10,
        throughput_rps: Math.random() * 1000 + 100
      },
      deployedAt: Math.random() > 0.5 ? new Date() : undefined,
      approvedBy: Math.random() > 0.5 ? 'john.doe@company.com' : undefined,
      riskLevel: riskLevels[Math.floor(Math.random() * riskLevels.length)],
      compliance: {
        nistAiRmf: Math.random() > 0.3,
        euAiAct: Math.random() > 0.4,
        iso42001: Math.random() > 0.5
      }
    };
  }

  static generateMockAlert(modelId: string): MonitoringAlert {
    const types: MonitoringAlert['type'][] = ['drift', 'performance', 'bias', 'anomaly'];
    const severities: MonitoringAlert['severity'][] = ['low', 'medium', 'high', 'critical'];
    const messages = [
      'Feature drift detected in input distribution',
      'Model performance degraded by 5%',
      'Bias detected in predictions for protected group',
      'Anomalous prediction patterns detected'
    ];
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      modelId,
      type: types[Math.floor(Math.random() * types.length)],
      severity: severities[Math.floor(Math.random() * severities.length)],
      message: messages[Math.floor(Math.random() * messages.length)],
      timestamp: new Date(Date.now() - Math.random() * 86400000),
      resolved: Math.random() > 0.6
    };
  }

  static generateAgentResponse(userMessage: string): AgentMessage {
    const responses = [
      "I've analyzed your experiment results. The Random Forest model shows promising performance with 94.2% accuracy. I recommend trying XGBoost with feature selection for potential improvement.",
      "Based on the data quality assessment, I suggest applying outlier detection and feature scaling before training. This could improve model stability.",
      "Your model is showing signs of drift. I recommend retraining with recent data and implementing continuous monitoring.",
      "The compliance check indicates missing documentation for EU AI Act requirements. I can help generate the necessary risk assessment documents.",
      "I notice the model's performance has degraded. Let me analyze the feature importance changes and suggest remediation strategies."
    ];
    
    return {
      id: Math.random().toString(36).substr(2, 9),
      type: 'agent',
      content: responses[Math.floor(Math.random() * responses.length)],
      timestamp: new Date(),
      context: {
        suggestion: "Consider implementing automated retraining pipeline"
      }
    };
  }
}

export const formatMetric = (value: number, decimals: number = 3): string => {
  return value.toFixed(decimals);
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'completed':
    case 'production':
    case 'excellent':
      return 'text-green-600';
    case 'running':
    case 'staging':
    case 'good':
      return 'text-blue-600';
    case 'failed':
    case 'archived':
    case 'poor':
      return 'text-red-600';
    case 'queued':
    case 'development':
    case 'fair':
      return 'text-yellow-600';
    default:
      return 'text-gray-600';
  }
};

export const getRiskColor = (level: string): string => {
  switch (level) {
    case 'low':
      return 'text-green-600';
    case 'medium':
      return 'text-yellow-600';
    case 'high':
      return 'text-red-600';
    default:
      return 'text-gray-600';
  }
};