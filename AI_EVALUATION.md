# Intelligence and Evaluation Notes

This JavaScript edition implements explainable threshold-based anomaly detection and multi-factor diagnostic reasoning. It does not use a trained ML model, an LLM, or autonomous agents.

## Current rules

- CPU: warning at 75%, critical at 85%.
- Memory: warning at 80%, critical at 90%.
- Disk: warning at 80%, critical at 90%.
- Controlled service failure: critical anomaly.
- Diagnosis combines the active service state and resource thresholds, then presents evidence and a recommended safe next step.

## Demonstration flow

`HEALTHY → APPROVAL → CONTROLLED FAILURE INJECTION → CRITICAL ANOMALY → ROOT-CAUSE EXPLANATION → APPROVAL → CONTROLLED RECOVERY → VERIFICATION → INCIDENT RECORD`

## Evaluation boundaries

The readings are synthetic demo values; no production telemetry, traffic analysis, log analysis, service dependency graph, predictive ML model, or production recovery is implemented in this migration starter. The UI labels the method as transparent rule-based reasoning. Evaluate detection correctness with unit/integration tests before using this as an operational system.
