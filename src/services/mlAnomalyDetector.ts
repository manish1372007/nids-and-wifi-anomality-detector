import * as tf from '@tensorflow/tfjs';

export interface MLAnomalyInput {
  failedLoginAttempts: number;
  eventFrequency: number;
  destinationPort: number;
  assetCriticality: 'low' | 'medium' | 'high' | 'critical';
}

export interface MLAnomalyResult {
  isAnomalous: boolean;
  anomalyProbability: number;
  confidence: number;
  modelType: string;
}

export interface MLModelPerformance {
  testSamples: number;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
}

let trainedModel: tf.Sequential | null = null;

function criticalityToNumber(
  criticality: MLAnomalyInput['assetCriticality']
): number {
  const values = {
    low: 0.25,
    medium: 0.5,
    high: 0.75,
    critical: 1,
  };

  return values[criticality];
}

function normalizeFeatures(input: MLAnomalyInput): number[] {
  return [
    Math.min(input.failedLoginAttempts / 100, 1),
    Math.min(input.eventFrequency / 300, 1),
    Math.min(input.destinationPort / 65535, 1),
    criticalityToNumber(input.assetCriticality),
  ];
}

function createTrainingData() {
  const normalExamples: number[][] = [];
  const anomalyExamples: number[][] = [];

  for (let i = 0; i < 150; i++) {
    normalExamples.push([
      Math.random() * 0.12,
      Math.random() * 0.25,
      Math.random(),
      0.25 + Math.random() * 0.5,
    ]);
  }

  for (let i = 0; i < 150; i++) {
    anomalyExamples.push([
      0.08 + Math.random() * 0.92,
      0.15 + Math.random() * 0.85,
      Math.random(),
      0.5 + Math.random() * 0.5,
    ]);
  }

  const features = tf.tensor2d([
    ...normalExamples,
    ...anomalyExamples,
  ]);

  const labels = tf.tensor2d([
    ...normalExamples.map(() => [0]),
    ...anomalyExamples.map(() => [1]),
  ]);

  return { features, labels };
}

async function trainModel(): Promise<tf.Sequential> {
  const model = tf.sequential();

  model.add(
    tf.layers.dense({
      inputShape: [4],
      units: 12,
      activation: 'relu',
    })
  );

  model.add(
    tf.layers.dense({
      units: 8,
      activation: 'relu',
    })
  );

  model.add(
    tf.layers.dense({
      units: 1,
      activation: 'sigmoid',
    })
  );

  model.compile({
    optimizer: tf.train.adam(0.01),
    loss: 'binaryCrossentropy',
    metrics: ['accuracy'],
  });

  const { features, labels } = createTrainingData();

  await model.fit(features, labels, {
    epochs: 25,
    batchSize: 32,
    shuffle: true,
    verbose: 0,
  });

  features.dispose();
  labels.dispose();

  return model;
}

export async function detectAnomaly(
  input: MLAnomalyInput
): Promise<MLAnomalyResult> {
  if (!trainedModel) {
    trainedModel = await trainModel();
  }

  const features = tf.tensor2d([normalizeFeatures(input)]);

  const prediction = trainedModel!.predict(features) as tf.Tensor;

  const probability = (await prediction.data())[0];

  features.dispose();
  prediction.dispose();

  const anomalyProbability = Math.round(probability * 100);
  const isAnomalous = probability >= 0.5;

  return {
    isAnomalous,
    anomalyProbability,
    confidence: isAnomalous
      ? anomalyProbability
      : 100 - anomalyProbability,
    modelType: 'TensorFlow.js Neural Network',
  };
}

export async function evaluateModel(): Promise<MLModelPerformance> {
  if (!trainedModel) {
    trainedModel = await trainModel();
  }

  const normalExamples: number[][] = [];
  const anomalyExamples: number[][] = [];

  for (let i = 0; i < 100; i++) {
    normalExamples.push([
      Math.random() * 0.12,
      Math.random() * 0.25,
      Math.random(),
      0.25 + Math.random() * 0.5,
    ]);
  }

  for (let i = 0; i < 100; i++) {
    anomalyExamples.push([
      0.08 + Math.random() * 0.92,
      0.15 + Math.random() * 0.85,
      Math.random(),
      0.5 + Math.random() * 0.5,
    ]);
  }

  const testFeatures = tf.tensor2d([
    ...normalExamples,
    ...anomalyExamples,
  ]);

  const predictions = trainedModel!.predict(testFeatures) as tf.Tensor;
  const probabilities = await predictions.data();

  let truePositive = 0;
  let trueNegative = 0;
  let falsePositive = 0;
  let falseNegative = 0;

  for (let i = 0; i < probabilities.length; i++) {
    const predicted = probabilities[i] >= 0.5 ? 1 : 0;
    const actual = i < 100 ? 0 : 1;

    if (actual === 1 && predicted === 1) {
      truePositive++;
    } else if (actual === 0 && predicted === 0) {
      trueNegative++;
    } else if (actual === 0 && predicted === 1) {
      falsePositive++;
    } else if (actual === 1 && predicted === 0) {
      falseNegative++;
    }
  }

  testFeatures.dispose();
  predictions.dispose();

  const total =
    truePositive +
    trueNegative +
    falsePositive +
    falseNegative;

  const accuracy =
    (truePositive + trueNegative) / total;

  const precision =
    truePositive /
    Math.max(truePositive + falsePositive, 1);

  const recall =
    truePositive /
    Math.max(truePositive + falseNegative, 1);

  const f1Score =
    (2 * precision * recall) /
    Math.max(precision + recall, 0.0001);

  return {
    testSamples: total,
    accuracy: Math.round(accuracy * 100),
    precision: Math.round(precision * 100),
    recall: Math.round(recall * 100),
    f1Score: Math.round(f1Score * 100),
  };
}