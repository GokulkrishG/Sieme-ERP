// Initial Seed Data for Job Work and Production end-to-end workflow
// Sourced directly from job_work_data.json, production_data.json, and assembly_data.json specifications.

export const INITIAL_JOB_WORK_MO = [
  {
    "id": "PR-2026-0001",
    "moNumber": "PR-2026-0001",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1530-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 8500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 6,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-01-05",
    "expectedCompletionDate": "2026-01-19",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-01-05T14:30:00Z"
  },
  {
    "id": "PR-2026-0002",
    "moNumber": "PR-2026-0002",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1575-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 4200,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "requiredQty": 6,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-01-12",
    "expectedCompletionDate": "2026-01-26",
    "createdBy": "EMP003",
    "createdAt": "2026-01-12T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-01-12T14:30:00Z"
  },
  {
    "id": "PR-2026-0003",
    "moNumber": "PR-2026-0003",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1515-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 3800,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-01-19",
    "expectedCompletionDate": "2026-02-02",
    "createdBy": "EMP004",
    "createdAt": "2026-01-19T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-01-19T14:30:00Z"
  },
  {
    "id": "PR-2026-0004",
    "moNumber": "PR-2026-0004",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1143L-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 18000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-01-26",
    "expectedCompletionDate": "2026-02-09",
    "createdBy": "EMP005",
    "createdAt": "2026-01-26T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-01-26T14:30:00Z"
  },
  {
    "id": "PR-2026-0005",
    "moNumber": "PR-2026-0005",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1115T-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 9000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 6,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-02-02",
    "expectedCompletionDate": "2026-02-16",
    "createdBy": "EMP006",
    "createdAt": "2026-02-02T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-02-02T14:30:00Z"
  },
  {
    "id": "PR-2026-0006",
    "moNumber": "PR-2026-0006",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-CA105-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 4500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "requiredQty": 6,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-02-09",
    "expectedCompletionDate": "2026-02-23",
    "createdBy": "EMP007",
    "createdAt": "2026-02-09T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-02-09T14:30:00Z"
  },
  {
    "id": "PR-2026-0007",
    "moNumber": "PR-2026-0007",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-CA102-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 4000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-02-16",
    "expectedCompletionDate": "2026-03-02",
    "createdBy": "EMP008",
    "createdAt": "2026-02-16T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-02-16T14:30:00Z"
  },
  {
    "id": "PR-2026-0008",
    "moNumber": "PR-2026-0008",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-WRA-ASM",
    "outputItemName": "Self Priming Monoblock Pump Assembly",
    "plannedQuantity": 5,
    "rate": 19000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-02-23",
    "expectedCompletionDate": "2026-03-09",
    "createdBy": "EMP001",
    "createdAt": "2026-02-23T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-02-23T14:30:00Z"
  },
  {
    "id": "PR-2026-0009",
    "moNumber": "PR-2026-0009",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FSCMPM-ASM",
    "outputItemName": "Canned Motor Pump Assembly",
    "plannedQuantity": 15,
    "rate": 8200,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 16,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-03-02",
    "expectedCompletionDate": "2026-03-16",
    "createdBy": "EMP002",
    "createdAt": "2026-03-02T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-03-02T14:30:00Z"
  },
  {
    "id": "PR-2026-0010",
    "moNumber": "PR-2026-0010",
    "vendorId": "VEN005",
    "vendorName": "Industrial Electrical Supplies",
    "outputItemCode": "FT-FSCMPS-ASM",
    "outputItemName": "Canned Motor Pump Assembly",
    "plannedQuantity": 15,
    "rate": 4100,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "requiredQty": 16,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-03-09",
    "expectedCompletionDate": "2026-03-23",
    "createdBy": "EMP003",
    "createdAt": "2026-03-09T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-03-09T14:30:00Z"
  },
  {
    "id": "PR-2026-0011",
    "moNumber": "PR-2026-0011",
    "vendorId": "VEN004",
    "vendorName": "Metro Shaft & Engineering",
    "outputItemCode": "FT-FIPP-ASM",
    "outputItemName": "FIPP Process Pump Assembly",
    "plannedQuantity": 15,
    "rate": 3700,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 16,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-03-16",
    "expectedCompletionDate": "2026-03-30",
    "createdBy": "EMP004",
    "createdAt": "2026-03-16T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-03-16T14:30:00Z"
  },
  {
    "id": "PR-2026-0012",
    "moNumber": "PR-2026-0012",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FAPP-ASM",
    "outputItemName": "FAPP Process Pump Assembly",
    "plannedQuantity": 15,
    "rate": 17500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 16,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-03-23",
    "expectedCompletionDate": "2026-04-06",
    "createdBy": "EMP005",
    "createdAt": "2026-03-23T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-03-23T14:30:00Z"
  },
  {
    "id": "PR-2026-0013",
    "moNumber": "PR-2026-0013",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1530-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 10,
    "rate": 8700,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1143L-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 11,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-03-30",
    "expectedCompletionDate": "2026-04-13",
    "createdBy": "EMP006",
    "createdAt": "2026-03-30T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-03-30T14:30:00Z"
  },
  {
    "id": "PR-2026-0014",
    "moNumber": "PR-2026-0014",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1575-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 10,
    "rate": 4300,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1143L-IMP",
        "itemName": "Impeller",
        "requiredQty": 11,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-04-06",
    "expectedCompletionDate": "2026-04-20",
    "createdBy": "EMP007",
    "createdAt": "2026-04-06T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-04-06T14:30:00Z"
  },
  {
    "id": "PR-2026-0015",
    "moNumber": "PR-2026-0015",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1515-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 10,
    "rate": 3900,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1143L-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 11,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-04-13",
    "expectedCompletionDate": "2026-04-27",
    "createdBy": "EMP008",
    "createdAt": "2026-04-13T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-04-13T14:30:00Z"
  },
  {
    "id": "PR-2026-0016",
    "moNumber": "PR-2026-0016",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1143L-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 10,
    "rate": 18500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1143L-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 11,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-04-20",
    "expectedCompletionDate": "2026-05-04",
    "createdBy": "EMP001",
    "createdAt": "2026-04-20T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-04-20T14:30:00Z"
  },
  {
    "id": "PR-2026-0017",
    "moNumber": "PR-2026-0017",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1115T-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 10,
    "rate": 8300,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1115T-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 11,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-04-27",
    "expectedCompletionDate": "2026-05-11",
    "createdBy": "EMP002",
    "createdAt": "2026-04-27T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-04-27T14:30:00Z"
  },
  {
    "id": "PR-2026-0018",
    "moNumber": "PR-2026-0018",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-CA105-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 10,
    "rate": 4150,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1115T-IMP",
        "itemName": "Impeller",
        "requiredQty": 11,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-05-04",
    "expectedCompletionDate": "2026-05-18",
    "createdBy": "EMP003",
    "createdAt": "2026-05-04T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-05-04T14:30:00Z"
  },
  {
    "id": "PR-2026-0019",
    "moNumber": "PR-2026-0019",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-CA102-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 10,
    "rate": 3750,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1115T-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 11,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-05-11",
    "expectedCompletionDate": "2026-05-25",
    "createdBy": "EMP004",
    "createdAt": "2026-05-11T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-05-11T14:30:00Z"
  },
  {
    "id": "PR-2026-0020",
    "moNumber": "PR-2026-0020",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-WRA-ASM",
    "outputItemName": "Self Priming Monoblock Pump Assembly",
    "plannedQuantity": 10,
    "rate": 17800,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-1115T-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 11,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-05-18",
    "expectedCompletionDate": "2026-06-01",
    "createdBy": "EMP005",
    "createdAt": "2026-05-18T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-05-18T14:30:00Z"
  },
  {
    "id": "PR-2026-0021",
    "moNumber": "PR-2026-0021",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FSCMPM-ASM",
    "outputItemName": "Canned Motor Pump Assembly",
    "plannedQuantity": 10,
    "rate": 8000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA105-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 11,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-05-25",
    "expectedCompletionDate": "2026-06-08",
    "createdBy": "EMP006",
    "createdAt": "2026-05-25T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-05-25T14:30:00Z"
  },
  {
    "id": "PR-2026-0022",
    "moNumber": "PR-2026-0022",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FSCMPS-ASM",
    "outputItemName": "Canned Motor Pump Assembly",
    "plannedQuantity": 10,
    "rate": 4000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA105-IMP",
        "itemName": "Impeller",
        "requiredQty": 11,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-06-01",
    "expectedCompletionDate": "2026-06-15",
    "createdBy": "EMP007",
    "createdAt": "2026-06-01T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-06-01T14:30:00Z"
  },
  {
    "id": "PR-2026-0023",
    "moNumber": "PR-2026-0023",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FIPP-ASM",
    "outputItemName": "FIPP Process Pump Assembly",
    "plannedQuantity": 10,
    "rate": 3600,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA105-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 11,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-06-08",
    "expectedCompletionDate": "2026-06-22",
    "createdBy": "EMP008",
    "createdAt": "2026-06-08T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-06-08T14:30:00Z"
  },
  {
    "id": "PR-2026-0024",
    "moNumber": "PR-2026-0024",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FAPP-ASM",
    "outputItemName": "FAPP Process Pump Assembly",
    "plannedQuantity": 10,
    "rate": 17000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA105-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 11,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-06-15",
    "expectedCompletionDate": "2026-06-29",
    "createdBy": "EMP001",
    "createdAt": "2026-06-15T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-06-15T14:30:00Z"
  },
  {
    "id": "PR-2026-0025",
    "moNumber": "PR-2026-0025",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1530-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 7900,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA102-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 6,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-06-22",
    "expectedCompletionDate": "2026-07-06",
    "createdBy": "EMP002",
    "createdAt": "2026-06-22T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-06-22T14:30:00Z"
  },
  {
    "id": "PR-2026-0026",
    "moNumber": "PR-2026-0026",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1575-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 3900,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA102-IMP",
        "itemName": "Impeller",
        "requiredQty": 6,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-06-29",
    "expectedCompletionDate": "2026-07-13",
    "createdBy": "EMP003",
    "createdAt": "2026-06-29T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-06-29T14:30:00Z"
  },
  {
    "id": "PR-2026-0027",
    "moNumber": "PR-2026-0027",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1515-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 3500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA102-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-07-06",
    "expectedCompletionDate": "2026-07-20",
    "createdBy": "EMP004",
    "createdAt": "2026-07-06T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-07-06T14:30:00Z"
  },
  {
    "id": "PR-2026-0028",
    "moNumber": "PR-2026-0028",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1143L-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 16500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-CA102-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-07-13",
    "expectedCompletionDate": "2026-07-27",
    "createdBy": "EMP005",
    "createdAt": "2026-07-13T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-07-13T14:30:00Z"
  },
  {
    "id": "PR-2026-0029",
    "moNumber": "PR-2026-0029",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1115T-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 7500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-WRA-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 6,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-07-20",
    "expectedCompletionDate": "2026-08-03",
    "createdBy": "EMP006",
    "createdAt": "2026-07-20T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-07-20T14:30:00Z"
  },
  {
    "id": "PR-2026-0030",
    "moNumber": "PR-2026-0030",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-CA105-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 3800,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-02",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-WRA-IMP",
        "itemName": "Impeller",
        "requiredQty": 6,
        "standardRack": "RCK-A-02"
      }
    ],
    "startDate": "2026-07-27",
    "expectedCompletionDate": "2026-08-10",
    "createdBy": "EMP007",
    "createdAt": "2026-07-27T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-07-27T14:30:00Z"
  },
  {
    "id": "PR-2026-0031",
    "moNumber": "PR-2026-0031",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-CA102-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 3400,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-WRA-SHA",
        "itemName": "Pump Shaft",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-08-03",
    "expectedCompletionDate": "2026-08-17",
    "createdBy": "EMP008",
    "createdAt": "2026-08-03T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-08-03T14:30:00Z"
  },
  {
    "id": "PR-2026-0032",
    "moNumber": "PR-2026-0032",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-WRA-ASM",
    "outputItemName": "Self Priming Monoblock Pump Assembly",
    "plannedQuantity": 5,
    "rate": 15500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-WRA-MOT",
        "itemName": "Motor Assembly",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-08-10",
    "expectedCompletionDate": "2026-08-24",
    "createdBy": "EMP001",
    "createdAt": "2026-08-10T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-08-10T14:30:00Z"
  },
  {
    "id": "PR-2026-0033",
    "moNumber": "PR-2026-0033",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FSCMPM-ASM",
    "outputItemName": "Canned Motor Pump Assembly",
    "plannedQuantity": 20,
    "rate": 12000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-FSCMPM-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 21,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-08-17",
    "expectedCompletionDate": "2026-08-31",
    "createdBy": "EMP002",
    "createdAt": "2026-08-17T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-08-17T14:30:00Z"
  },
  {
    "id": "PR-2026-0034",
    "moNumber": "PR-2026-0034",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FSCMPS-ASM",
    "outputItemName": "Canned Motor Pump Assembly",
    "plannedQuantity": 20,
    "rate": 9500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-FSCMPM-ROT",
        "itemName": "Rotor Assembly",
        "requiredQty": 21,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-08-24",
    "expectedCompletionDate": "2026-09-07",
    "createdBy": "EMP003",
    "createdAt": "2026-08-24T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-08-24T14:30:00Z"
  },
  {
    "id": "PR-2026-0035",
    "moNumber": "PR-2026-0035",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FIPP-ASM",
    "outputItemName": "FIPP Process Pump Assembly",
    "plannedQuantity": 20,
    "rate": 3200,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-FSCMPM-SLV",
        "itemName": "Sleeve Bearing",
        "requiredQty": 21,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-08-31",
    "expectedCompletionDate": "2026-09-14",
    "createdBy": "EMP004",
    "createdAt": "2026-08-31T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-08-31T14:30:00Z"
  },
  {
    "id": "PR-2026-0036",
    "moNumber": "PR-2026-0036",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-FAPP-ASM",
    "outputItemName": "FAPP Process Pump Assembly",
    "plannedQuantity": 20,
    "rate": 18000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-FSCMPM-STA",
        "itemName": "Stator Assembly",
        "requiredQty": 21,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-09-07",
    "expectedCompletionDate": "2026-09-21",
    "createdBy": "EMP005",
    "createdAt": "2026-09-07T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-09-07T14:30:00Z"
  },
  {
    "id": "PR-2026-0037",
    "moNumber": "PR-2026-0037",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1530-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 11500,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-A-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-FSCMPS-CAS",
        "itemName": "Pump Casing",
        "requiredQty": 6,
        "standardRack": "RCK-A-01"
      }
    ],
    "startDate": "2026-09-14",
    "expectedCompletionDate": "2026-09-28",
    "createdBy": "EMP006",
    "createdAt": "2026-09-14T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-09-14T14:30:00Z"
  },
  {
    "id": "PR-2026-0038",
    "moNumber": "PR-2026-0038",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1575-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 9000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-FSCMPS-ROT",
        "itemName": "Rotor Assembly",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-09-21",
    "expectedCompletionDate": "2026-10-05",
    "createdBy": "EMP007",
    "createdAt": "2026-09-21T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-09-21T14:30:00Z"
  },
  {
    "id": "PR-2026-0039",
    "moNumber": "PR-2026-0039",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "outputItemCode": "FT-1515-ASM",
    "outputItemName": "Transformer Oil Pump Assembly",
    "plannedQuantity": 5,
    "rate": 3000,
    "currency": "INR",
    "processName": "Subcontracting & Precision Job Work",
    "targetRack": "RCK-B-01",
    "status": "APPROVED",
    "inputComponents": [
      {
        "itemCode": "FT-FSCMPS-SLV",
        "itemName": "Sleeve Bearing",
        "requiredQty": 6,
        "standardRack": "RCK-B-01"
      }
    ],
    "startDate": "2026-09-28",
    "expectedCompletionDate": "2026-10-12",
    "createdBy": "EMP008",
    "createdAt": "2026-09-28T09:00:00Z",
    "approvedBy": "Gokulnath Operations Mgr",
    "approvedAt": "2026-09-28T14:30:00Z"
  }
];

export const INITIAL_JW_MATERIAL_SLIPS = [
  {
    "id": "JWS-PR-2026-0001",
    "slipNumber": "JWS-PR-2026-0001",
    "jwMoNumber": "PR-2026-0001",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1530-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1530-CAS-0001",
          "FT26-FT-1530-CAS-0002",
          "FT26-FT-1530-CAS-0003",
          "FT26-FT-1530-CAS-0004",
          "FT26-FT-1530-CAS-0005",
          "FT26-FT-1530-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-01-05T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-01-05T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0002",
    "slipNumber": "JWS-PR-2026-0002",
    "jwMoNumber": "PR-2026-0002",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1530-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1530-IMP-0001",
          "FT26-FT-1530-IMP-0002",
          "FT26-FT-1530-IMP-0003",
          "FT26-FT-1530-IMP-0004",
          "FT26-FT-1530-IMP-0005",
          "FT26-FT-1530-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-01-12T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-01-12T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-12T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0003",
    "slipNumber": "JWS-PR-2026-0003",
    "jwMoNumber": "PR-2026-0003",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1530-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1530-SHA-0001",
          "FT26-FT-1530-SHA-0002",
          "FT26-FT-1530-SHA-0003",
          "FT26-FT-1530-SHA-0004",
          "FT26-FT-1530-SHA-0005",
          "FT26-FT-1530-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-01-19T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-01-19T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-19T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0004",
    "slipNumber": "JWS-PR-2026-0004",
    "jwMoNumber": "PR-2026-0004",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1530-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1530-MOT-0001",
          "FT26-FT-1530-MOT-0002",
          "FT26-FT-1530-MOT-0003",
          "FT26-FT-1530-MOT-0004",
          "FT26-FT-1530-MOT-0005",
          "FT26-FT-1530-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-01-26T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-01-26T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-26T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0005",
    "slipNumber": "JWS-PR-2026-0005",
    "jwMoNumber": "PR-2026-0005",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1575-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1575-CAS-0001",
          "FT26-FT-1575-CAS-0002",
          "FT26-FT-1575-CAS-0003",
          "FT26-FT-1575-CAS-0004",
          "FT26-FT-1575-CAS-0005",
          "FT26-FT-1575-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-02-02T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-02-02T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-02T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0006",
    "slipNumber": "JWS-PR-2026-0006",
    "jwMoNumber": "PR-2026-0006",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1575-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1575-IMP-0001",
          "FT26-FT-1575-IMP-0002",
          "FT26-FT-1575-IMP-0003",
          "FT26-FT-1575-IMP-0004",
          "FT26-FT-1575-IMP-0005",
          "FT26-FT-1575-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-02-09T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-02-09T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-09T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0007",
    "slipNumber": "JWS-PR-2026-0007",
    "jwMoNumber": "PR-2026-0007",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1575-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1575-SHA-0001",
          "FT26-FT-1575-SHA-0002",
          "FT26-FT-1575-SHA-0003",
          "FT26-FT-1575-SHA-0004",
          "FT26-FT-1575-SHA-0005",
          "FT26-FT-1575-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-02-16T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-02-16T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-16T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0008",
    "slipNumber": "JWS-PR-2026-0008",
    "jwMoNumber": "PR-2026-0008",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1575-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-1575-MOT-0001",
          "FT26-FT-1575-MOT-0002",
          "FT26-FT-1575-MOT-0003",
          "FT26-FT-1575-MOT-0004",
          "FT26-FT-1575-MOT-0005",
          "FT26-FT-1575-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-02-23T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-02-23T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-23T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0009",
    "slipNumber": "JWS-PR-2026-0009",
    "jwMoNumber": "PR-2026-0009",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1515-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 16,
        "scannedSerials": [
          "FT26-FT-1515-CAS-0001",
          "FT26-FT-1515-CAS-0002",
          "FT26-FT-1515-CAS-0003",
          "FT26-FT-1515-CAS-0004",
          "FT26-FT-1515-CAS-0005",
          "FT26-FT-1515-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-03-02T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-03-02T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-02T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0010",
    "slipNumber": "JWS-PR-2026-0010",
    "jwMoNumber": "PR-2026-0010",
    "vendorId": "VEN005",
    "vendorName": "Industrial Electrical Supplies",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1515-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 16,
        "scannedSerials": [
          "FT26-FT-1515-IMP-0001",
          "FT26-FT-1515-IMP-0002",
          "FT26-FT-1515-IMP-0003",
          "FT26-FT-1515-IMP-0004",
          "FT26-FT-1515-IMP-0005",
          "FT26-FT-1515-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-03-09T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-03-09T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-09T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0011",
    "slipNumber": "JWS-PR-2026-0011",
    "jwMoNumber": "PR-2026-0011",
    "vendorId": "VEN004",
    "vendorName": "Metro Shaft & Engineering",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1515-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 16,
        "scannedSerials": [
          "FT26-FT-1515-SHA-0001",
          "FT26-FT-1515-SHA-0002",
          "FT26-FT-1515-SHA-0003",
          "FT26-FT-1515-SHA-0004",
          "FT26-FT-1515-SHA-0005",
          "FT26-FT-1515-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-03-16T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-03-16T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-16T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0012",
    "slipNumber": "JWS-PR-2026-0012",
    "jwMoNumber": "PR-2026-0012",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1515-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 16,
        "scannedSerials": [
          "FT26-FT-1515-MOT-0001",
          "FT26-FT-1515-MOT-0002",
          "FT26-FT-1515-MOT-0003",
          "FT26-FT-1515-MOT-0004",
          "FT26-FT-1515-MOT-0005",
          "FT26-FT-1515-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-03-23T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-03-23T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-23T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0013",
    "slipNumber": "JWS-PR-2026-0013",
    "jwMoNumber": "PR-2026-0013",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1143L-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1143L-CAS-0001",
          "FT26-FT-1143L-CAS-0002",
          "FT26-FT-1143L-CAS-0003",
          "FT26-FT-1143L-CAS-0004",
          "FT26-FT-1143L-CAS-0005",
          "FT26-FT-1143L-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-03-30T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-03-30T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-30T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0014",
    "slipNumber": "JWS-PR-2026-0014",
    "jwMoNumber": "PR-2026-0014",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1143L-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1143L-IMP-0001",
          "FT26-FT-1143L-IMP-0002",
          "FT26-FT-1143L-IMP-0003",
          "FT26-FT-1143L-IMP-0004",
          "FT26-FT-1143L-IMP-0005",
          "FT26-FT-1143L-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-04-06T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-04-06T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-06T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0015",
    "slipNumber": "JWS-PR-2026-0015",
    "jwMoNumber": "PR-2026-0015",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1143L-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1143L-SHA-0001",
          "FT26-FT-1143L-SHA-0002",
          "FT26-FT-1143L-SHA-0003",
          "FT26-FT-1143L-SHA-0004",
          "FT26-FT-1143L-SHA-0005",
          "FT26-FT-1143L-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-04-13T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-04-13T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-13T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0016",
    "slipNumber": "JWS-PR-2026-0016",
    "jwMoNumber": "PR-2026-0016",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1143L-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1143L-MOT-0001",
          "FT26-FT-1143L-MOT-0002",
          "FT26-FT-1143L-MOT-0003",
          "FT26-FT-1143L-MOT-0004",
          "FT26-FT-1143L-MOT-0005",
          "FT26-FT-1143L-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-04-20T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-04-20T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-20T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0017",
    "slipNumber": "JWS-PR-2026-0017",
    "jwMoNumber": "PR-2026-0017",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1115T-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1115T-CAS-0001",
          "FT26-FT-1115T-CAS-0002",
          "FT26-FT-1115T-CAS-0003",
          "FT26-FT-1115T-CAS-0004",
          "FT26-FT-1115T-CAS-0005",
          "FT26-FT-1115T-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-04-27T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-04-27T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-27T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0018",
    "slipNumber": "JWS-PR-2026-0018",
    "jwMoNumber": "PR-2026-0018",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1115T-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1115T-IMP-0001",
          "FT26-FT-1115T-IMP-0002",
          "FT26-FT-1115T-IMP-0003",
          "FT26-FT-1115T-IMP-0004",
          "FT26-FT-1115T-IMP-0005",
          "FT26-FT-1115T-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-05-04T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-05-04T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-04T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0019",
    "slipNumber": "JWS-PR-2026-0019",
    "jwMoNumber": "PR-2026-0019",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1115T-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1115T-SHA-0001",
          "FT26-FT-1115T-SHA-0002",
          "FT26-FT-1115T-SHA-0003",
          "FT26-FT-1115T-SHA-0004",
          "FT26-FT-1115T-SHA-0005",
          "FT26-FT-1115T-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-05-11T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-05-11T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-11T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0020",
    "slipNumber": "JWS-PR-2026-0020",
    "jwMoNumber": "PR-2026-0020",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-1115T-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-1115T-MOT-0001",
          "FT26-FT-1115T-MOT-0002",
          "FT26-FT-1115T-MOT-0003",
          "FT26-FT-1115T-MOT-0004",
          "FT26-FT-1115T-MOT-0005",
          "FT26-FT-1115T-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-05-18T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-05-18T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-18T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0021",
    "slipNumber": "JWS-PR-2026-0021",
    "jwMoNumber": "PR-2026-0021",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA105-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-CA105-CAS-0001",
          "FT26-FT-CA105-CAS-0002",
          "FT26-FT-CA105-CAS-0003",
          "FT26-FT-CA105-CAS-0004",
          "FT26-FT-CA105-CAS-0005",
          "FT26-FT-CA105-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-05-25T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-05-25T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-25T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0022",
    "slipNumber": "JWS-PR-2026-0022",
    "jwMoNumber": "PR-2026-0022",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA105-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-CA105-IMP-0001",
          "FT26-FT-CA105-IMP-0002",
          "FT26-FT-CA105-IMP-0003",
          "FT26-FT-CA105-IMP-0004",
          "FT26-FT-CA105-IMP-0005",
          "FT26-FT-CA105-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-06-01T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-06-01T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-01T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0023",
    "slipNumber": "JWS-PR-2026-0023",
    "jwMoNumber": "PR-2026-0023",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA105-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-CA105-SHA-0001",
          "FT26-FT-CA105-SHA-0002",
          "FT26-FT-CA105-SHA-0003",
          "FT26-FT-CA105-SHA-0004",
          "FT26-FT-CA105-SHA-0005",
          "FT26-FT-CA105-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-06-08T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-06-08T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-08T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0024",
    "slipNumber": "JWS-PR-2026-0024",
    "jwMoNumber": "PR-2026-0024",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA105-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 11,
        "scannedSerials": [
          "FT26-FT-CA105-MOT-0001",
          "FT26-FT-CA105-MOT-0002",
          "FT26-FT-CA105-MOT-0003",
          "FT26-FT-CA105-MOT-0004",
          "FT26-FT-CA105-MOT-0005",
          "FT26-FT-CA105-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-06-15T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-06-15T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-15T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0025",
    "slipNumber": "JWS-PR-2026-0025",
    "jwMoNumber": "PR-2026-0025",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA102-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-CA102-CAS-0001",
          "FT26-FT-CA102-CAS-0002",
          "FT26-FT-CA102-CAS-0003",
          "FT26-FT-CA102-CAS-0004",
          "FT26-FT-CA102-CAS-0005",
          "FT26-FT-CA102-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-06-22T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-06-22T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-22T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0026",
    "slipNumber": "JWS-PR-2026-0026",
    "jwMoNumber": "PR-2026-0026",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA102-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-CA102-IMP-0001",
          "FT26-FT-CA102-IMP-0002",
          "FT26-FT-CA102-IMP-0003",
          "FT26-FT-CA102-IMP-0004",
          "FT26-FT-CA102-IMP-0005",
          "FT26-FT-CA102-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-06-29T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-06-29T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-29T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0027",
    "slipNumber": "JWS-PR-2026-0027",
    "jwMoNumber": "PR-2026-0027",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA102-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-CA102-SHA-0001",
          "FT26-FT-CA102-SHA-0002",
          "FT26-FT-CA102-SHA-0003",
          "FT26-FT-CA102-SHA-0004",
          "FT26-FT-CA102-SHA-0005",
          "FT26-FT-CA102-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-07-06T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-07-06T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-06T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0028",
    "slipNumber": "JWS-PR-2026-0028",
    "jwMoNumber": "PR-2026-0028",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-CA102-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-CA102-MOT-0001",
          "FT26-FT-CA102-MOT-0002",
          "FT26-FT-CA102-MOT-0003",
          "FT26-FT-CA102-MOT-0004",
          "FT26-FT-CA102-MOT-0005",
          "FT26-FT-CA102-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-07-13T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-07-13T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-13T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0029",
    "slipNumber": "JWS-PR-2026-0029",
    "jwMoNumber": "PR-2026-0029",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-WRA-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-WRA-CAS-0001",
          "FT26-FT-WRA-CAS-0002",
          "FT26-FT-WRA-CAS-0003",
          "FT26-FT-WRA-CAS-0004",
          "FT26-FT-WRA-CAS-0005",
          "FT26-FT-WRA-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-07-20T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-07-20T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-20T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0030",
    "slipNumber": "JWS-PR-2026-0030",
    "jwMoNumber": "PR-2026-0030",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-WRA-IMP",
        "rackLocation": "RCK-A-02",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-WRA-IMP-0001",
          "FT26-FT-WRA-IMP-0002",
          "FT26-FT-WRA-IMP-0003",
          "FT26-FT-WRA-IMP-0004",
          "FT26-FT-WRA-IMP-0005",
          "FT26-FT-WRA-IMP-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-07-27T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-07-27T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-27T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0031",
    "slipNumber": "JWS-PR-2026-0031",
    "jwMoNumber": "PR-2026-0031",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-WRA-SHA",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-WRA-SHA-0001",
          "FT26-FT-WRA-SHA-0002",
          "FT26-FT-WRA-SHA-0003",
          "FT26-FT-WRA-SHA-0004",
          "FT26-FT-WRA-SHA-0005",
          "FT26-FT-WRA-SHA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-08-03T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-08-03T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-03T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0032",
    "slipNumber": "JWS-PR-2026-0032",
    "jwMoNumber": "PR-2026-0032",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-WRA-MOT",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-WRA-MOT-0001",
          "FT26-FT-WRA-MOT-0002",
          "FT26-FT-WRA-MOT-0003",
          "FT26-FT-WRA-MOT-0004",
          "FT26-FT-WRA-MOT-0005",
          "FT26-FT-WRA-MOT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-08-10T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-08-10T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-10T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0033",
    "slipNumber": "JWS-PR-2026-0033",
    "jwMoNumber": "PR-2026-0033",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-FSCMPM-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 21,
        "scannedSerials": [
          "FT26-FT-FSCMPM-CAS-0001",
          "FT26-FT-FSCMPM-CAS-0002",
          "FT26-FT-FSCMPM-CAS-0003",
          "FT26-FT-FSCMPM-CAS-0004",
          "FT26-FT-FSCMPM-CAS-0005",
          "FT26-FT-FSCMPM-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-08-17T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-08-17T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-17T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0034",
    "slipNumber": "JWS-PR-2026-0034",
    "jwMoNumber": "PR-2026-0034",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-FSCMPM-ROT",
        "rackLocation": "RCK-B-01",
        "quantity": 21,
        "scannedSerials": [
          "FT26-FT-FSCMPM-ROT-0001",
          "FT26-FT-FSCMPM-ROT-0002",
          "FT26-FT-FSCMPM-ROT-0003",
          "FT26-FT-FSCMPM-ROT-0004",
          "FT26-FT-FSCMPM-ROT-0005",
          "FT26-FT-FSCMPM-ROT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-08-24T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-08-24T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-24T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0035",
    "slipNumber": "JWS-PR-2026-0035",
    "jwMoNumber": "PR-2026-0035",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-FSCMPM-SLV",
        "rackLocation": "RCK-B-01",
        "quantity": 21,
        "scannedSerials": [
          "FT26-FT-FSCMPM-SLV-0001",
          "FT26-FT-FSCMPM-SLV-0002",
          "FT26-FT-FSCMPM-SLV-0003",
          "FT26-FT-FSCMPM-SLV-0004",
          "FT26-FT-FSCMPM-SLV-0005",
          "FT26-FT-FSCMPM-SLV-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-08-31T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-08-31T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-31T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0036",
    "slipNumber": "JWS-PR-2026-0036",
    "jwMoNumber": "PR-2026-0036",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-FSCMPM-STA",
        "rackLocation": "RCK-B-01",
        "quantity": 21,
        "scannedSerials": [
          "FT26-FT-FSCMPM-STA-0001",
          "FT26-FT-FSCMPM-STA-0002",
          "FT26-FT-FSCMPM-STA-0003",
          "FT26-FT-FSCMPM-STA-0004",
          "FT26-FT-FSCMPM-STA-0005",
          "FT26-FT-FSCMPM-STA-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-09-07T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-09-07T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-07T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0037",
    "slipNumber": "JWS-PR-2026-0037",
    "jwMoNumber": "PR-2026-0037",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-FSCMPS-CAS",
        "rackLocation": "RCK-A-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-FSCMPS-CAS-0001",
          "FT26-FT-FSCMPS-CAS-0002",
          "FT26-FT-FSCMPS-CAS-0003",
          "FT26-FT-FSCMPS-CAS-0004",
          "FT26-FT-FSCMPS-CAS-0005",
          "FT26-FT-FSCMPS-CAS-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-09-14T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-09-14T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-14T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0038",
    "slipNumber": "JWS-PR-2026-0038",
    "jwMoNumber": "PR-2026-0038",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-FSCMPS-ROT",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-FSCMPS-ROT-0001",
          "FT26-FT-FSCMPS-ROT-0002",
          "FT26-FT-FSCMPS-ROT-0003",
          "FT26-FT-FSCMPS-ROT-0004",
          "FT26-FT-FSCMPS-ROT-0005",
          "FT26-FT-FSCMPS-ROT-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-09-21T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-09-21T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-21T17:00:00Z"
  },
  {
    "id": "JWS-PR-2026-0039",
    "slipNumber": "JWS-PR-2026-0039",
    "jwMoNumber": "PR-2026-0039",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "status": "ISSUED",
    "pickedItems": [
      {
        "itemCode": "FT-FSCMPS-SLV",
        "rackLocation": "RCK-B-01",
        "quantity": 6,
        "scannedSerials": [
          "FT26-FT-FSCMPS-SLV-0001",
          "FT26-FT-FSCMPS-SLV-0002",
          "FT26-FT-FSCMPS-SLV-0003",
          "FT26-FT-FSCMPS-SLV-0004",
          "FT26-FT-FSCMPS-SLV-0005",
          "FT26-FT-FSCMPS-SLV-0006"
        ]
      }
    ],
    "createdBy": "Karthik Subbaraj",
    "createdAt": "2026-09-28T10:00:00Z",
    "approvedBy": "Gokulnath Stores Mgr",
    "approvedAt": "2026-09-28T16:00:00Z",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-28T17:00:00Z"
  }
];

export const INITIAL_JW_POS = [
  {
    "id": "PO0001",
    "poNumber": "PO-2026-0001",
    "jwMoNumber": "PR-2026-0001",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1530-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 8500,
    "totalValue": 51000,
    "deliveryDate": "2026-02-19",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0001",
    "matchedInvoiceAmount": 51000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-02-04T00:00:00"
  },
  {
    "id": "PO0002",
    "poNumber": "PO-2026-0002",
    "jwMoNumber": "PR-2026-0002",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1575-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 4200,
    "totalValue": 25200,
    "deliveryDate": "2026-02-22",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0002",
    "matchedInvoiceAmount": 25200,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-02-07T00:00:00"
  },
  {
    "id": "PO0003",
    "poNumber": "PO-2026-0003",
    "jwMoNumber": "PR-2026-0003",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1515-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3800,
    "totalValue": 22800,
    "deliveryDate": "2026-02-25",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0003",
    "matchedInvoiceAmount": 22800,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-02-10T00:00:00"
  },
  {
    "id": "PO0004",
    "poNumber": "PO-2026-0004",
    "jwMoNumber": "PR-2026-0004",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1143L-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 18000,
    "totalValue": 108000,
    "deliveryDate": "2026-02-28",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0004",
    "matchedInvoiceAmount": 108000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-02-13T00:00:00"
  },
  {
    "id": "PO0005",
    "poNumber": "PO-2026-0005",
    "jwMoNumber": "PR-2026-0005",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1115T-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 9000,
    "totalValue": 54000,
    "deliveryDate": "2026-03-03",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0005",
    "matchedInvoiceAmount": 54000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-02-16T00:00:00"
  },
  {
    "id": "PO0006",
    "poNumber": "PO-2026-0006",
    "jwMoNumber": "PR-2026-0006",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-CA105-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 4500,
    "totalValue": 27000,
    "deliveryDate": "2026-03-06",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0006",
    "matchedInvoiceAmount": 27000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-02-19T00:00:00"
  },
  {
    "id": "PO0007",
    "poNumber": "PO-2026-0007",
    "jwMoNumber": "PR-2026-0007",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-CA102-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 4000,
    "totalValue": 24000,
    "deliveryDate": "2026-03-09",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0007",
    "matchedInvoiceAmount": 24000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-02-22T00:00:00"
  },
  {
    "id": "PO0008",
    "poNumber": "PO-2026-0008",
    "jwMoNumber": "PR-2026-0008",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-WRA-ASM",
    "itemName": "Self Priming Monoblock Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 19000,
    "totalValue": 114000,
    "deliveryDate": "2026-03-12",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0008",
    "matchedInvoiceAmount": 114000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-02-25T00:00:00"
  },
  {
    "id": "PO0009",
    "poNumber": "PO-2026-0009",
    "jwMoNumber": "PR-2026-0009",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FSCMPM-ASM",
    "itemName": "Canned Motor Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 15,
    "acceptedQuantity": 15,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 8200,
    "totalValue": 131200,
    "deliveryDate": "2026-03-18",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0009",
    "matchedInvoiceAmount": 131200,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-02-28T00:00:00"
  },
  {
    "id": "PO0010",
    "poNumber": "PO-2026-0010",
    "jwMoNumber": "PR-2026-0010",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FSCMPS-ASM",
    "itemName": "Canned Motor Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 15,
    "acceptedQuantity": 15,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 4100,
    "totalValue": 65600,
    "deliveryDate": "2026-03-21",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0010",
    "matchedInvoiceAmount": 65600,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-03-03T00:00:00"
  },
  {
    "id": "PO0011",
    "poNumber": "PO-2026-0011",
    "jwMoNumber": "PR-2026-0011",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FIPP-ASM",
    "itemName": "FIPP Process Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 16,
    "acceptedQuantity": 16,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3700,
    "totalValue": 59200,
    "deliveryDate": "2026-03-24",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0011",
    "matchedInvoiceAmount": 59200,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-03-06T00:00:00"
  },
  {
    "id": "PO0012",
    "poNumber": "PO-2026-0012",
    "jwMoNumber": "PR-2026-0012",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FAPP-ASM",
    "itemName": "FAPP Process Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 15,
    "acceptedQuantity": 15,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 17500,
    "totalValue": 280000,
    "deliveryDate": "2026-03-27",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0012",
    "matchedInvoiceAmount": 280000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-03-09T00:00:00"
  },
  {
    "id": "PO0013",
    "poNumber": "PO-2026-0013",
    "jwMoNumber": "PR-2026-0013",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1530-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 8700,
    "totalValue": 95700,
    "deliveryDate": "2026-03-27",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0013",
    "matchedInvoiceAmount": 95700,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-03-12T00:00:00"
  },
  {
    "id": "PO0014",
    "poNumber": "PO-2026-0014",
    "jwMoNumber": "PR-2026-0014",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1575-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 4300,
    "totalValue": 47300,
    "deliveryDate": "2026-03-30",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0014",
    "matchedInvoiceAmount": 47300,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-03-15T00:00:00"
  },
  {
    "id": "PO0015",
    "poNumber": "PO-2026-0015",
    "jwMoNumber": "PR-2026-0015",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1515-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 11,
    "acceptedQuantity": 11,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3900,
    "totalValue": 42900,
    "deliveryDate": "2026-04-02",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0015",
    "matchedInvoiceAmount": 42900,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-03-18T00:00:00"
  },
  {
    "id": "PO0016",
    "poNumber": "PO-2026-0016",
    "jwMoNumber": "PR-2026-0016",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1143L-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 18500,
    "totalValue": 203500,
    "deliveryDate": "2026-04-05",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0016",
    "matchedInvoiceAmount": 203500,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-03-21T00:00:00"
  },
  {
    "id": "PO0017",
    "poNumber": "PO-2026-0017",
    "jwMoNumber": "PR-2026-0017",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1115T-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 8300,
    "totalValue": 91300,
    "deliveryDate": "2026-04-08",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0017",
    "matchedInvoiceAmount": 91300,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-03-24T00:00:00"
  },
  {
    "id": "PO0018",
    "poNumber": "PO-2026-0018",
    "jwMoNumber": "PR-2026-0018",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-CA105-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 4150,
    "totalValue": 45650,
    "deliveryDate": "2026-04-11",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0018",
    "matchedInvoiceAmount": 45650,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-03-27T00:00:00"
  },
  {
    "id": "PO0019",
    "poNumber": "PO-2026-0019",
    "jwMoNumber": "PR-2026-0019",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-CA102-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 11,
    "acceptedQuantity": 11,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3750,
    "totalValue": 41250,
    "deliveryDate": "2026-04-14",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0019",
    "matchedInvoiceAmount": 41250,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-03-30T00:00:00"
  },
  {
    "id": "PO0020",
    "poNumber": "PO-2026-0020",
    "jwMoNumber": "PR-2026-0020",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-WRA-ASM",
    "itemName": "Self Priming Monoblock Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 17800,
    "totalValue": 195800,
    "deliveryDate": "2026-04-17",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0020",
    "matchedInvoiceAmount": 195800,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-04-02T00:00:00"
  },
  {
    "id": "PO0021",
    "poNumber": "PO-2026-0021",
    "jwMoNumber": "PR-2026-0021",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FSCMPM-ASM",
    "itemName": "Canned Motor Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 8000,
    "totalValue": 88000,
    "deliveryDate": "2026-04-23",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0021",
    "matchedInvoiceAmount": 88000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-04-05T00:00:00"
  },
  {
    "id": "PO0022",
    "poNumber": "PO-2026-0022",
    "jwMoNumber": "PR-2026-0022",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FSCMPS-ASM",
    "itemName": "Canned Motor Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 4000,
    "totalValue": 44000,
    "deliveryDate": "2026-04-26",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0022",
    "matchedInvoiceAmount": 44000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-04-08T00:00:00"
  },
  {
    "id": "PO0023",
    "poNumber": "PO-2026-0023",
    "jwMoNumber": "PR-2026-0023",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FIPP-ASM",
    "itemName": "FIPP Process Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 11,
    "acceptedQuantity": 11,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3600,
    "totalValue": 39600,
    "deliveryDate": "2026-04-29",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0023",
    "matchedInvoiceAmount": 39600,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-04-11T00:00:00"
  },
  {
    "id": "PO0024",
    "poNumber": "PO-2026-0024",
    "jwMoNumber": "PR-2026-0024",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FAPP-ASM",
    "itemName": "FAPP Process Pump Assembly",
    "quantity": 11,
    "dispatchedQuantity": 11,
    "returnedQuantity": 10,
    "acceptedQuantity": 10,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 17000,
    "totalValue": 187000,
    "deliveryDate": "2026-05-02",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0024",
    "matchedInvoiceAmount": 187000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-04-14T00:00:00"
  },
  {
    "id": "PO0025",
    "poNumber": "PO-2026-0025",
    "jwMoNumber": "PR-2026-0025",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1530-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 7900,
    "totalValue": 47400,
    "deliveryDate": "2026-05-02",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0025",
    "matchedInvoiceAmount": 47400,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-04-17T00:00:00"
  },
  {
    "id": "PO0026",
    "poNumber": "PO-2026-0026",
    "jwMoNumber": "PR-2026-0026",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1575-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 3900,
    "totalValue": 23400,
    "deliveryDate": "2026-05-05",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0026",
    "matchedInvoiceAmount": 23400,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-04-20T00:00:00"
  },
  {
    "id": "PO0027",
    "poNumber": "PO-2026-0027",
    "jwMoNumber": "PR-2026-0027",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1515-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3500,
    "totalValue": 21000,
    "deliveryDate": "2026-05-08",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0027",
    "matchedInvoiceAmount": 21000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-04-23T00:00:00"
  },
  {
    "id": "PO0028",
    "poNumber": "PO-2026-0028",
    "jwMoNumber": "PR-2026-0028",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1143L-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 16500,
    "totalValue": 99000,
    "deliveryDate": "2026-05-11",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0028",
    "matchedInvoiceAmount": 99000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-04-26T00:00:00"
  },
  {
    "id": "PO0029",
    "poNumber": "PO-2026-0029",
    "jwMoNumber": "PR-2026-0029",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1115T-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 7500,
    "totalValue": 45000,
    "deliveryDate": "2026-05-14",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0029",
    "matchedInvoiceAmount": 45000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-04-29T00:00:00"
  },
  {
    "id": "PO0030",
    "poNumber": "PO-2026-0030",
    "jwMoNumber": "PR-2026-0030",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-CA105-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 3800,
    "totalValue": 22800,
    "deliveryDate": "2026-05-17",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0030",
    "matchedInvoiceAmount": 22800,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-05-02T00:00:00"
  },
  {
    "id": "PO0031",
    "poNumber": "PO-2026-0031",
    "jwMoNumber": "PR-2026-0031",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-CA102-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3400,
    "totalValue": 20400,
    "deliveryDate": "2026-05-20",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0031",
    "matchedInvoiceAmount": 20400,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-05-05T00:00:00"
  },
  {
    "id": "PO0032",
    "poNumber": "PO-2026-0032",
    "jwMoNumber": "PR-2026-0032",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-WRA-ASM",
    "itemName": "Self Priming Monoblock Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 15500,
    "totalValue": 93000,
    "deliveryDate": "2026-05-23",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0032",
    "matchedInvoiceAmount": 93000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-05-08T00:00:00"
  },
  {
    "id": "PO0033",
    "poNumber": "PO-2026-0033",
    "jwMoNumber": "PR-2026-0033",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FSCMPM-ASM",
    "itemName": "Canned Motor Pump Assembly",
    "quantity": 21,
    "dispatchedQuantity": 21,
    "returnedQuantity": 20,
    "acceptedQuantity": 20,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 12000,
    "totalValue": 252000,
    "deliveryDate": "2026-05-29",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0033",
    "matchedInvoiceAmount": 252000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-05-11T00:00:00"
  },
  {
    "id": "PO0034",
    "poNumber": "PO-2026-0034",
    "jwMoNumber": "PR-2026-0034",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FSCMPS-ASM",
    "itemName": "Canned Motor Pump Assembly",
    "quantity": 21,
    "dispatchedQuantity": 21,
    "returnedQuantity": 20,
    "acceptedQuantity": 20,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 9500,
    "totalValue": 199500,
    "deliveryDate": "2026-06-01",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0034",
    "matchedInvoiceAmount": 199500,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-05-14T00:00:00"
  },
  {
    "id": "PO0035",
    "poNumber": "PO-2026-0035",
    "jwMoNumber": "PR-2026-0035",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FIPP-ASM",
    "itemName": "FIPP Process Pump Assembly",
    "quantity": 21,
    "dispatchedQuantity": 21,
    "returnedQuantity": 21,
    "acceptedQuantity": 21,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3200,
    "totalValue": 67200,
    "deliveryDate": "2026-06-04",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0035",
    "matchedInvoiceAmount": 67200,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-05-17T00:00:00"
  },
  {
    "id": "PO0036",
    "poNumber": "PO-2026-0036",
    "jwMoNumber": "PR-2026-0036",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FAPP-ASM",
    "itemName": "FAPP Process Pump Assembly",
    "quantity": 21,
    "dispatchedQuantity": 21,
    "returnedQuantity": 20,
    "acceptedQuantity": 20,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 18000,
    "totalValue": 378000,
    "deliveryDate": "2026-06-07",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0036",
    "matchedInvoiceAmount": 378000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-05-20T00:00:00"
  },
  {
    "id": "PO0037",
    "poNumber": "PO-2026-0037",
    "jwMoNumber": "PR-2026-0037",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1530-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 11500,
    "totalValue": 69000,
    "deliveryDate": "2026-06-07",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0037",
    "matchedInvoiceAmount": 69000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-05-23T00:00:00"
  },
  {
    "id": "PO0038",
    "poNumber": "PO-2026-0038",
    "jwMoNumber": "PR-2026-0038",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1575-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 5,
    "acceptedQuantity": 5,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 9000,
    "totalValue": 54000,
    "deliveryDate": "2026-06-10",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0038",
    "matchedInvoiceAmount": 54000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-05-26T00:00:00"
  },
  {
    "id": "PO0039",
    "poNumber": "PO-2026-0039",
    "jwMoNumber": "PR-2026-0039",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-1515-ASM",
    "itemName": "Transformer Oil Pump Assembly",
    "quantity": 6,
    "dispatchedQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3000,
    "totalValue": 18000,
    "deliveryDate": "2026-06-13",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0039",
    "matchedInvoiceAmount": 18000,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER05",
    "createdAt": "2026-05-29T00:00:00"
  },
  {
    "id": "PO0040",
    "poNumber": "PO-2026-0040",
    "jwMoNumber": "PR-2026-0010",
    "vendorId": "VEN005",
    "vendorName": "Industrial Electrical Supplies",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FSCMPS-ASM",
    "itemName": "Canned Motor Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 15,
    "acceptedQuantity": 15,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 4100,
    "totalValue": 65600,
    "deliveryDate": "2026-06-26",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0040",
    "matchedInvoiceAmount": 65600,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER01",
    "createdAt": "2026-06-01T00:00:00"
  },
  {
    "id": "PO0041",
    "poNumber": "PO-2026-0041",
    "jwMoNumber": "PR-2026-0011",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FIPP-ASM",
    "itemName": "FIPP Process Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 15,
    "acceptedQuantity": 15,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 3700,
    "totalValue": 59200,
    "deliveryDate": "2026-06-22",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0041",
    "matchedInvoiceAmount": 59200,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER02",
    "createdAt": "2026-06-04T00:00:00"
  },
  {
    "id": "PO0042",
    "poNumber": "PO-2026-0042",
    "jwMoNumber": "PR-2026-0011",
    "vendorId": "VEN003",
    "vendorName": "Prime Impeller Industries",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FIPP-ASM",
    "itemName": "FIPP Process Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 15,
    "acceptedQuantity": 15,
    "rejectedQuantity": 0,
    "pendingQuantity": 1,
    "rate": 3700,
    "totalValue": 59200,
    "deliveryDate": "2026-06-22",
    "status": "IN_PROGRESS",
    "matchedInvoiceNo": "INV-0042",
    "matchedInvoiceAmount": 59200,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER03",
    "createdAt": "2026-06-07T00:00:00"
  },
  {
    "id": "PO0043",
    "poNumber": "PO-2026-0043",
    "jwMoNumber": "PR-2026-0011",
    "vendorId": "VEN004",
    "vendorName": "Metro Shaft & Engineering",
    "processName": "Precision Job Work Sub-Contracting",
    "itemCode": "FT-FIPP-ASM",
    "itemName": "FIPP Process Pump Assembly",
    "quantity": 16,
    "dispatchedQuantity": 16,
    "returnedQuantity": 16,
    "acceptedQuantity": 16,
    "rejectedQuantity": 0,
    "pendingQuantity": 0,
    "rate": 3700,
    "totalValue": 59200,
    "deliveryDate": "2026-06-22",
    "status": "CLOSED",
    "matchedInvoiceNo": "INV-0043",
    "matchedInvoiceAmount": 59200,
    "invoiceMatchStatus": "MATCHED",
    "createdBy": "BUYER04",
    "createdAt": "2026-06-10T00:00:00"
  }
];

export const INITIAL_JW_DISPATCHES = [
  {
    "id": "DC-0001",
    "dcNumber": "DC-0001",
    "jwMoNumber": "PR-2026-0001",
    "jwPoNumber": "PO-2026-0001",
    "slipNumber": "JWS-PR-2026-0001",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-04",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-1530-CAS-0001",
          "FT26-FT-1530-CAS-0002",
          "FT26-FT-1530-CAS-0003",
          "FT26-FT-1530-CAS-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-03-04T00:00:00"
  },
  {
    "id": "DC-0002",
    "dcNumber": "DC-0002",
    "jwMoNumber": "PR-2026-0002",
    "jwPoNumber": "PO-2026-0002",
    "slipNumber": "JWS-PR-2026-0002",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-07",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-1530-IMP-0001",
          "FT26-FT-1530-IMP-0002",
          "FT26-FT-1530-IMP-0003",
          "FT26-FT-1530-IMP-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-03-07T00:00:00"
  },
  {
    "id": "DC-0003",
    "dcNumber": "DC-0003",
    "jwMoNumber": "PR-2026-0003",
    "jwPoNumber": "PO-2026-0003",
    "slipNumber": "JWS-PR-2026-0003",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-10",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-1530-SHA-0001",
          "FT26-FT-1530-SHA-0002",
          "FT26-FT-1530-SHA-0003",
          "FT26-FT-1530-SHA-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-03-10T00:00:00"
  },
  {
    "id": "DC-0004",
    "dcNumber": "DC-0004",
    "jwMoNumber": "PR-2026-0004",
    "jwPoNumber": "PO-2026-0004",
    "slipNumber": "JWS-PR-2026-0004",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-13",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-1530-MOT-0001",
          "FT26-FT-1530-MOT-0002",
          "FT26-FT-1530-MOT-0003",
          "FT26-FT-1530-MOT-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-03-13T00:00:00"
  },
  {
    "id": "DC-0005",
    "dcNumber": "DC-0005",
    "jwMoNumber": "PR-2026-0005",
    "jwPoNumber": "PO-2026-0005",
    "slipNumber": "JWS-PR-2026-0005",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-16",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-1575-CAS-0001",
          "FT26-FT-1575-CAS-0002",
          "FT26-FT-1575-CAS-0003",
          "FT26-FT-1575-CAS-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-03-16T00:00:00"
  },
  {
    "id": "DC-0006",
    "dcNumber": "DC-0006",
    "jwMoNumber": "PR-2026-0006",
    "jwPoNumber": "PO-2026-0006",
    "slipNumber": "JWS-PR-2026-0006",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-19",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-1575-IMP-0001",
          "FT26-FT-1575-IMP-0002",
          "FT26-FT-1575-IMP-0003",
          "FT26-FT-1575-IMP-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-03-19T00:00:00"
  },
  {
    "id": "DC-0007",
    "dcNumber": "DC-0007",
    "jwMoNumber": "PR-2026-0007",
    "jwPoNumber": "PO-2026-0007",
    "slipNumber": "JWS-PR-2026-0007",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-22",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-1575-SHA-0001",
          "FT26-FT-1575-SHA-0002",
          "FT26-FT-1575-SHA-0003",
          "FT26-FT-1575-SHA-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-03-22T00:00:00"
  },
  {
    "id": "DC-0008",
    "dcNumber": "DC-0008",
    "jwMoNumber": "PR-2026-0008",
    "jwPoNumber": "PO-2026-0008",
    "slipNumber": "JWS-PR-2026-0008",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-25",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-1575-MOT-0001",
          "FT26-FT-1575-MOT-0002",
          "FT26-FT-1575-MOT-0003",
          "FT26-FT-1575-MOT-0004"
        ]
      }
    ],
    "totalPieces": 6,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-03-25T00:00:00"
  },
  {
    "id": "DC-0009",
    "dcNumber": "DC-0009",
    "jwMoNumber": "PR-2026-0009",
    "jwPoNumber": "PO-2026-0009",
    "slipNumber": "JWS-PR-2026-0009",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-28",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "quantity": 16,
        "serials": [
          "FT26-FT-1515-CAS-0001",
          "FT26-FT-1515-CAS-0002",
          "FT26-FT-1515-CAS-0003",
          "FT26-FT-1515-CAS-0004"
        ]
      }
    ],
    "totalPieces": 16,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-03-28T00:00:00"
  },
  {
    "id": "DC-0010",
    "dcNumber": "DC-0010",
    "jwMoNumber": "PR-2026-0010",
    "jwPoNumber": "PO-2026-0010",
    "slipNumber": "JWS-PR-2026-0010",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-03-31",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "quantity": 16,
        "serials": [
          "FT26-FT-1515-IMP-0001",
          "FT26-FT-1515-IMP-0002",
          "FT26-FT-1515-IMP-0003",
          "FT26-FT-1515-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-ROT",
        "itemName": "Rotor Assembly",
        "quantity": 4,
        "serials": [
          "FT26-FT-FSCMPS-ROT-0001",
          "FT26-FT-FSCMPS-ROT-0002",
          "FT26-FT-FSCMPS-ROT-0003",
          "FT26-FT-FSCMPS-ROT-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-SLV",
        "itemName": "Sleeve Bearing",
        "quantity": 4,
        "serials": [
          "FT26-FT-FSCMPS-SLV-0001",
          "FT26-FT-FSCMPS-SLV-0002",
          "FT26-FT-FSCMPS-SLV-0003",
          "FT26-FT-FSCMPS-SLV-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-STA",
        "itemName": "Stator Assembly",
        "quantity": 4,
        "serials": [
          "FT26-FT-FSCMPS-STA-0001",
          "FT26-FT-FSCMPS-STA-0002",
          "FT26-FT-FSCMPS-STA-0003",
          "FT26-FT-FSCMPS-STA-0004"
        ]
      }
    ],
    "totalPieces": 28,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-03-31T00:00:00"
  },
  {
    "id": "DC-0011",
    "dcNumber": "DC-0011",
    "jwMoNumber": "PR-2026-0011",
    "jwPoNumber": "PO-2026-0011",
    "slipNumber": "JWS-PR-2026-0011",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-03",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "quantity": 16,
        "serials": [
          "FT26-FT-1515-SHA-0001",
          "FT26-FT-1515-SHA-0002",
          "FT26-FT-1515-SHA-0003",
          "FT26-FT-1515-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-CAS",
        "itemName": "Process Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-FIPP-CAS-0001",
          "FT26-FT-FIPP-CAS-0002",
          "FT26-FT-FIPP-CAS-0003",
          "FT26-FT-FIPP-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-IMP",
        "itemName": "Process Pump Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-FIPP-IMP-0001",
          "FT26-FT-FIPP-IMP-0002",
          "FT26-FT-FIPP-IMP-0003",
          "FT26-FT-FIPP-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-SHA",
        "itemName": "Process Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-FIPP-SHA-0001",
          "FT26-FT-FIPP-SHA-0002",
          "FT26-FT-FIPP-SHA-0003",
          "FT26-FT-FIPP-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-FIPP-SEAL-0001",
          "FT26-FT-FIPP-SEAL-0002",
          "FT26-FT-FIPP-SEAL-0003",
          "FT26-FT-FIPP-SEAL-0004"
        ]
      }
    ],
    "totalPieces": 40,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-04-03T00:00:00"
  },
  {
    "id": "DC-0012",
    "dcNumber": "DC-0012",
    "jwMoNumber": "PR-2026-0012",
    "jwPoNumber": "PO-2026-0012",
    "slipNumber": "JWS-PR-2026-0012",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-06",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "quantity": 16,
        "serials": [
          "FT26-FT-1515-MOT-0001",
          "FT26-FT-1515-MOT-0002",
          "FT26-FT-1515-MOT-0003",
          "FT26-FT-1515-MOT-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-CAS",
        "itemName": "Process Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-CAS-0001",
          "FT26-FT-FAPP-CAS-0002",
          "FT26-FT-FAPP-CAS-0003",
          "FT26-FT-FAPP-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-IMP",
        "itemName": "Process Pump Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-IMP-0001",
          "FT26-FT-FAPP-IMP-0002",
          "FT26-FT-FAPP-IMP-0003",
          "FT26-FT-FAPP-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-SHA",
        "itemName": "Process Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-SHA-0001",
          "FT26-FT-FAPP-SHA-0002",
          "FT26-FT-FAPP-SHA-0003",
          "FT26-FT-FAPP-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-SEAL-0001",
          "FT26-FT-FAPP-SEAL-0002",
          "FT26-FT-FAPP-SEAL-0003",
          "FT26-FT-FAPP-SEAL-0004"
        ]
      }
    ],
    "totalPieces": 40,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-04-06T00:00:00"
  },
  {
    "id": "DC-0013",
    "dcNumber": "DC-0013",
    "jwMoNumber": "PR-2026-0013",
    "jwPoNumber": "PO-2026-0013",
    "slipNumber": "JWS-PR-2026-0013",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-09",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1143L-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-CAS-0001",
          "FT26-FT-1143L-CAS-0002",
          "FT26-FT-1143L-CAS-0003",
          "FT26-FT-1143L-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-1530-CAS-0001",
          "FT26-FT-1530-CAS-0002",
          "FT26-FT-1530-CAS-0003",
          "FT26-FT-1530-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-1530-IMP-0001",
          "FT26-FT-1530-IMP-0002",
          "FT26-FT-1530-IMP-0003",
          "FT26-FT-1530-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-1530-SHA-0001",
          "FT26-FT-1530-SHA-0002",
          "FT26-FT-1530-SHA-0003",
          "FT26-FT-1530-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-1530-MOT-0001",
          "FT26-FT-1530-MOT-0002",
          "FT26-FT-1530-MOT-0003",
          "FT26-FT-1530-MOT-0004"
        ]
      }
    ],
    "totalPieces": 55,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-04-09T00:00:00"
  },
  {
    "id": "DC-0014",
    "dcNumber": "DC-0014",
    "jwMoNumber": "PR-2026-0014",
    "jwPoNumber": "PO-2026-0014",
    "slipNumber": "JWS-PR-2026-0014",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-12",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-1143L-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-IMP-0001",
          "FT26-FT-1143L-IMP-0002",
          "FT26-FT-1143L-IMP-0003",
          "FT26-FT-1143L-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-CAS-0001",
          "FT26-FT-1575-CAS-0002",
          "FT26-FT-1575-CAS-0003",
          "FT26-FT-1575-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-IMP-0001",
          "FT26-FT-1575-IMP-0002",
          "FT26-FT-1575-IMP-0003",
          "FT26-FT-1575-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-SHA-0001",
          "FT26-FT-1575-SHA-0002",
          "FT26-FT-1575-SHA-0003",
          "FT26-FT-1575-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-MOT-0001",
          "FT26-FT-1575-MOT-0002",
          "FT26-FT-1575-MOT-0003",
          "FT26-FT-1575-MOT-0004"
        ]
      }
    ],
    "totalPieces": 55,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-04-12T00:00:00"
  },
  {
    "id": "DC-0015",
    "dcNumber": "DC-0015",
    "jwMoNumber": "PR-2026-0015",
    "jwPoNumber": "PO-2026-0015",
    "slipNumber": "JWS-PR-2026-0015",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-15",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1143L-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-SHA-0001",
          "FT26-FT-1143L-SHA-0002",
          "FT26-FT-1143L-SHA-0003",
          "FT26-FT-1143L-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "quantity": 4,
        "serials": [
          "FT26-FT-1515-CAS-0001",
          "FT26-FT-1515-CAS-0002",
          "FT26-FT-1515-CAS-0003",
          "FT26-FT-1515-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "quantity": 4,
        "serials": [
          "FT26-FT-1515-IMP-0001",
          "FT26-FT-1515-IMP-0002",
          "FT26-FT-1515-IMP-0003",
          "FT26-FT-1515-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "quantity": 4,
        "serials": [
          "FT26-FT-1515-SHA-0001",
          "FT26-FT-1515-SHA-0002",
          "FT26-FT-1515-SHA-0003",
          "FT26-FT-1515-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "quantity": 4,
        "serials": [
          "FT26-FT-1515-MOT-0001",
          "FT26-FT-1515-MOT-0002",
          "FT26-FT-1515-MOT-0003",
          "FT26-FT-1515-MOT-0004"
        ]
      }
    ],
    "totalPieces": 27,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-04-15T00:00:00"
  },
  {
    "id": "DC-0016",
    "dcNumber": "DC-0016",
    "jwMoNumber": "PR-2026-0016",
    "jwPoNumber": "PO-2026-0016",
    "slipNumber": "JWS-PR-2026-0016",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-18",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1143L-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-MOT-0001",
          "FT26-FT-1143L-MOT-0002",
          "FT26-FT-1143L-MOT-0003",
          "FT26-FT-1143L-MOT-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-CAS-0001",
          "FT26-FT-1143L-CAS-0002",
          "FT26-FT-1143L-CAS-0003",
          "FT26-FT-1143L-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-IMP-0001",
          "FT26-FT-1143L-IMP-0002",
          "FT26-FT-1143L-IMP-0003",
          "FT26-FT-1143L-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-SHA-0001",
          "FT26-FT-1143L-SHA-0002",
          "FT26-FT-1143L-SHA-0003",
          "FT26-FT-1143L-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-1143L-MOT-0001",
          "FT26-FT-1143L-MOT-0002",
          "FT26-FT-1143L-MOT-0003",
          "FT26-FT-1143L-MOT-0004"
        ]
      }
    ],
    "totalPieces": 55,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-04-18T00:00:00"
  },
  {
    "id": "DC-0017",
    "dcNumber": "DC-0017",
    "jwMoNumber": "PR-2026-0017",
    "jwPoNumber": "PO-2026-0017",
    "slipNumber": "JWS-PR-2026-0017",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-21",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-1115T-CAS",
        "itemName": "Pump Casing",
        "quantity": 8,
        "serials": [
          "FT26-FT-1115T-CAS-0001",
          "FT26-FT-1115T-CAS-0002",
          "FT26-FT-1115T-CAS-0003",
          "FT26-FT-1115T-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-CAS",
        "itemName": "Pump Casing",
        "quantity": 21,
        "serials": [
          "FT26-FT-1115T-CAS-0001",
          "FT26-FT-1115T-CAS-0002",
          "FT26-FT-1115T-CAS-0003",
          "FT26-FT-1115T-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-IMP",
        "itemName": "Impeller",
        "quantity": 21,
        "serials": [
          "FT26-FT-1115T-IMP-0001",
          "FT26-FT-1115T-IMP-0002",
          "FT26-FT-1115T-IMP-0003",
          "FT26-FT-1115T-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-SHA",
        "itemName": "Pump Shaft",
        "quantity": 21,
        "serials": [
          "FT26-FT-1115T-SHA-0001",
          "FT26-FT-1115T-SHA-0002",
          "FT26-FT-1115T-SHA-0003",
          "FT26-FT-1115T-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-MOT",
        "itemName": "Motor Assembly",
        "quantity": 21,
        "serials": [
          "FT26-FT-1115T-MOT-0001",
          "FT26-FT-1115T-MOT-0002",
          "FT26-FT-1115T-MOT-0003",
          "FT26-FT-1115T-MOT-0004"
        ]
      }
    ],
    "totalPieces": 92,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-04-21T00:00:00"
  },
  {
    "id": "DC-0018",
    "dcNumber": "DC-0018",
    "jwMoNumber": "PR-2026-0018",
    "jwPoNumber": "PO-2026-0018",
    "slipNumber": "JWS-PR-2026-0018",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-24",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1115T-IMP",
        "itemName": "Impeller",
        "quantity": 8,
        "serials": [
          "FT26-FT-1115T-IMP-0001",
          "FT26-FT-1115T-IMP-0002",
          "FT26-FT-1115T-IMP-0003",
          "FT26-FT-1115T-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-CAS-0001",
          "FT26-FT-CA105-CAS-0002",
          "FT26-FT-CA105-CAS-0003",
          "FT26-FT-CA105-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-IMP-0001",
          "FT26-FT-CA105-IMP-0002",
          "FT26-FT-CA105-IMP-0003",
          "FT26-FT-CA105-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-SHA-0001",
          "FT26-FT-CA105-SHA-0002",
          "FT26-FT-CA105-SHA-0003",
          "FT26-FT-CA105-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-MOT-0001",
          "FT26-FT-CA105-MOT-0002",
          "FT26-FT-CA105-MOT-0003",
          "FT26-FT-CA105-MOT-0004"
        ]
      }
    ],
    "totalPieces": 52,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-04-24T00:00:00"
  },
  {
    "id": "DC-0019",
    "dcNumber": "DC-0019",
    "jwMoNumber": "PR-2026-0019",
    "jwPoNumber": "PO-2026-0019",
    "slipNumber": "JWS-PR-2026-0019",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-27",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-1115T-SHA",
        "itemName": "Pump Shaft",
        "quantity": 8,
        "serials": [
          "FT26-FT-1115T-SHA-0001",
          "FT26-FT-1115T-SHA-0002",
          "FT26-FT-1115T-SHA-0003",
          "FT26-FT-1115T-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-CAS",
        "itemName": "Pump Casing",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-CAS-0001",
          "FT26-FT-CA102-CAS-0002",
          "FT26-FT-CA102-CAS-0003",
          "FT26-FT-CA102-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-IMP",
        "itemName": "Impeller",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-IMP-0001",
          "FT26-FT-CA102-IMP-0002",
          "FT26-FT-CA102-IMP-0003",
          "FT26-FT-CA102-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-SHA",
        "itemName": "Pump Shaft",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-SHA-0001",
          "FT26-FT-CA102-SHA-0002",
          "FT26-FT-CA102-SHA-0003",
          "FT26-FT-CA102-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-MOT",
        "itemName": "Motor Assembly",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-MOT-0001",
          "FT26-FT-CA102-MOT-0002",
          "FT26-FT-CA102-MOT-0003",
          "FT26-FT-CA102-MOT-0004"
        ]
      }
    ],
    "totalPieces": 92,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-04-27T00:00:00"
  },
  {
    "id": "DC-0020",
    "dcNumber": "DC-0020",
    "jwMoNumber": "PR-2026-0020",
    "jwPoNumber": "PO-2026-0020",
    "slipNumber": "JWS-PR-2026-0020",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-04-30",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-1115T-MOT",
        "itemName": "Motor Assembly",
        "quantity": 8,
        "serials": [
          "FT26-FT-1115T-MOT-0001",
          "FT26-FT-1115T-MOT-0002",
          "FT26-FT-1115T-MOT-0003",
          "FT26-FT-1115T-MOT-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-CAS",
        "itemName": "Pump Casing",
        "quantity": 12,
        "serials": [
          "FT26-FT-WRA-CAS-0001",
          "FT26-FT-WRA-CAS-0002",
          "FT26-FT-WRA-CAS-0003",
          "FT26-FT-WRA-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-IMP",
        "itemName": "Impeller",
        "quantity": 12,
        "serials": [
          "FT26-FT-WRA-IMP-0001",
          "FT26-FT-WRA-IMP-0002",
          "FT26-FT-WRA-IMP-0003",
          "FT26-FT-WRA-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-SHA",
        "itemName": "Pump Shaft",
        "quantity": 12,
        "serials": [
          "FT26-FT-WRA-SHA-0001",
          "FT26-FT-WRA-SHA-0002",
          "FT26-FT-WRA-SHA-0003",
          "FT26-FT-WRA-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-MOT",
        "itemName": "Motor Assembly",
        "quantity": 12,
        "serials": [
          "FT26-FT-WRA-MOT-0001",
          "FT26-FT-WRA-MOT-0002",
          "FT26-FT-WRA-MOT-0003",
          "FT26-FT-WRA-MOT-0004"
        ]
      }
    ],
    "totalPieces": 56,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-04-30T00:00:00"
  },
  {
    "id": "DC-0021",
    "dcNumber": "DC-0021",
    "jwMoNumber": "PR-2026-0021",
    "jwPoNumber": "PO-2026-0021",
    "slipNumber": "JWS-PR-2026-0021",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-03",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-CA105-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-CAS-0001",
          "FT26-FT-CA105-CAS-0002",
          "FT26-FT-CA105-CAS-0003",
          "FT26-FT-CA105-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-CAS",
        "itemName": "Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-FSCMPM-CAS-0001",
          "FT26-FT-FSCMPM-CAS-0002",
          "FT26-FT-FSCMPM-CAS-0003",
          "FT26-FT-FSCMPM-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-ROT",
        "itemName": "Rotor Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-FSCMPM-ROT-0001",
          "FT26-FT-FSCMPM-ROT-0002",
          "FT26-FT-FSCMPM-ROT-0003",
          "FT26-FT-FSCMPM-ROT-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-SLV",
        "itemName": "Sleeve Bearing",
        "quantity": 6,
        "serials": [
          "FT26-FT-FSCMPM-SLV-0001",
          "FT26-FT-FSCMPM-SLV-0002",
          "FT26-FT-FSCMPM-SLV-0003",
          "FT26-FT-FSCMPM-SLV-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-STA",
        "itemName": "Stator Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-FSCMPM-STA-0001",
          "FT26-FT-FSCMPM-STA-0002",
          "FT26-FT-FSCMPM-STA-0003",
          "FT26-FT-FSCMPM-STA-0004"
        ]
      }
    ],
    "totalPieces": 35,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-05-03T00:00:00"
  },
  {
    "id": "DC-0022",
    "dcNumber": "DC-0022",
    "jwMoNumber": "PR-2026-0022",
    "jwPoNumber": "PO-2026-0022",
    "slipNumber": "JWS-PR-2026-0022",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-06",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-CA105-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-IMP-0001",
          "FT26-FT-CA105-IMP-0002",
          "FT26-FT-CA105-IMP-0003",
          "FT26-FT-CA105-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-FSCMPS-CAS-0001",
          "FT26-FT-FSCMPS-CAS-0002",
          "FT26-FT-FSCMPS-CAS-0003",
          "FT26-FT-FSCMPS-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-ROT",
        "itemName": "Rotor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-FSCMPS-ROT-0001",
          "FT26-FT-FSCMPS-ROT-0002",
          "FT26-FT-FSCMPS-ROT-0003",
          "FT26-FT-FSCMPS-ROT-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-SLV",
        "itemName": "Sleeve Bearing",
        "quantity": 11,
        "serials": [
          "FT26-FT-FSCMPS-SLV-0001",
          "FT26-FT-FSCMPS-SLV-0002",
          "FT26-FT-FSCMPS-SLV-0003",
          "FT26-FT-FSCMPS-SLV-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-STA",
        "itemName": "Stator Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-FSCMPS-STA-0001",
          "FT26-FT-FSCMPS-STA-0002",
          "FT26-FT-FSCMPS-STA-0003",
          "FT26-FT-FSCMPS-STA-0004"
        ]
      }
    ],
    "totalPieces": 55,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-05-06T00:00:00"
  },
  {
    "id": "DC-0023",
    "dcNumber": "DC-0023",
    "jwMoNumber": "PR-2026-0023",
    "jwPoNumber": "PO-2026-0023",
    "slipNumber": "JWS-PR-2026-0023",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-09",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-CA105-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-SHA-0001",
          "FT26-FT-CA105-SHA-0002",
          "FT26-FT-CA105-SHA-0003",
          "FT26-FT-CA105-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-CAS",
        "itemName": "Process Pump Casing",
        "quantity": 21,
        "serials": [
          "FT26-FT-FIPP-CAS-0001",
          "FT26-FT-FIPP-CAS-0002",
          "FT26-FT-FIPP-CAS-0003",
          "FT26-FT-FIPP-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-IMP",
        "itemName": "Process Pump Impeller",
        "quantity": 21,
        "serials": [
          "FT26-FT-FIPP-IMP-0001",
          "FT26-FT-FIPP-IMP-0002",
          "FT26-FT-FIPP-IMP-0003",
          "FT26-FT-FIPP-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-SHA",
        "itemName": "Process Pump Shaft",
        "quantity": 21,
        "serials": [
          "FT26-FT-FIPP-SHA-0001",
          "FT26-FT-FIPP-SHA-0002",
          "FT26-FT-FIPP-SHA-0003",
          "FT26-FT-FIPP-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "quantity": 21,
        "serials": [
          "FT26-FT-FIPP-SEAL-0001",
          "FT26-FT-FIPP-SEAL-0002",
          "FT26-FT-FIPP-SEAL-0003",
          "FT26-FT-FIPP-SEAL-0004"
        ]
      }
    ],
    "totalPieces": 95,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-05-09T00:00:00"
  },
  {
    "id": "DC-0024",
    "dcNumber": "DC-0024",
    "jwMoNumber": "PR-2026-0024",
    "jwPoNumber": "PO-2026-0024",
    "slipNumber": "JWS-PR-2026-0024",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-12",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-CA105-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-CA105-MOT-0001",
          "FT26-FT-CA105-MOT-0002",
          "FT26-FT-CA105-MOT-0003",
          "FT26-FT-CA105-MOT-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-CAS",
        "itemName": "Process Pump Casing",
        "quantity": 16,
        "serials": [
          "FT26-FT-FAPP-CAS-0001",
          "FT26-FT-FAPP-CAS-0002",
          "FT26-FT-FAPP-CAS-0003",
          "FT26-FT-FAPP-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-IMP",
        "itemName": "Process Pump Impeller",
        "quantity": 16,
        "serials": [
          "FT26-FT-FAPP-IMP-0001",
          "FT26-FT-FAPP-IMP-0002",
          "FT26-FT-FAPP-IMP-0003",
          "FT26-FT-FAPP-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-SHA",
        "itemName": "Process Pump Shaft",
        "quantity": 16,
        "serials": [
          "FT26-FT-FAPP-SHA-0001",
          "FT26-FT-FAPP-SHA-0002",
          "FT26-FT-FAPP-SHA-0003",
          "FT26-FT-FAPP-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "quantity": 16,
        "serials": [
          "FT26-FT-FAPP-SEAL-0001",
          "FT26-FT-FAPP-SEAL-0002",
          "FT26-FT-FAPP-SEAL-0003",
          "FT26-FT-FAPP-SEAL-0004"
        ]
      }
    ],
    "totalPieces": 75,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-05-12T00:00:00"
  },
  {
    "id": "DC-0025",
    "dcNumber": "DC-0025",
    "jwMoNumber": "PR-2026-0025",
    "jwPoNumber": "PO-2026-0025",
    "slipNumber": "JWS-PR-2026-0025",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-15",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-CA102-CAS",
        "itemName": "Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-CA102-CAS-0001",
          "FT26-FT-CA102-CAS-0002",
          "FT26-FT-CA102-CAS-0003",
          "FT26-FT-CA102-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "quantity": 12,
        "serials": [
          "FT26-FT-1530-CAS-0001",
          "FT26-FT-1530-CAS-0002",
          "FT26-FT-1530-CAS-0003",
          "FT26-FT-1530-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "quantity": 12,
        "serials": [
          "FT26-FT-1530-IMP-0001",
          "FT26-FT-1530-IMP-0002",
          "FT26-FT-1530-IMP-0003",
          "FT26-FT-1530-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "quantity": 12,
        "serials": [
          "FT26-FT-1530-SHA-0001",
          "FT26-FT-1530-SHA-0002",
          "FT26-FT-1530-SHA-0003",
          "FT26-FT-1530-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "quantity": 12,
        "serials": [
          "FT26-FT-1530-MOT-0001",
          "FT26-FT-1530-MOT-0002",
          "FT26-FT-1530-MOT-0003",
          "FT26-FT-1530-MOT-0004"
        ]
      }
    ],
    "totalPieces": 54,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-05-15T00:00:00"
  },
  {
    "id": "DC-0026",
    "dcNumber": "DC-0026",
    "jwMoNumber": "PR-2026-0026",
    "jwPoNumber": "PO-2026-0026",
    "slipNumber": "JWS-PR-2026-0026",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-18",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-CA102-IMP",
        "itemName": "Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-CA102-IMP-0001",
          "FT26-FT-CA102-IMP-0002",
          "FT26-FT-CA102-IMP-0003",
          "FT26-FT-CA102-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-CAS-0001",
          "FT26-FT-1575-CAS-0002",
          "FT26-FT-1575-CAS-0003",
          "FT26-FT-1575-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-IMP-0001",
          "FT26-FT-1575-IMP-0002",
          "FT26-FT-1575-IMP-0003",
          "FT26-FT-1575-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-SHA-0001",
          "FT26-FT-1575-SHA-0002",
          "FT26-FT-1575-SHA-0003",
          "FT26-FT-1575-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-1575-MOT-0001",
          "FT26-FT-1575-MOT-0002",
          "FT26-FT-1575-MOT-0003",
          "FT26-FT-1575-MOT-0004"
        ]
      }
    ],
    "totalPieces": 50,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-05-18T00:00:00"
  },
  {
    "id": "DC-0027",
    "dcNumber": "DC-0027",
    "jwMoNumber": "PR-2026-0027",
    "jwPoNumber": "PO-2026-0027",
    "slipNumber": "JWS-PR-2026-0027",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-21",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-CA102-SHA",
        "itemName": "Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-CA102-SHA-0001",
          "FT26-FT-CA102-SHA-0002",
          "FT26-FT-CA102-SHA-0003",
          "FT26-FT-CA102-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "quantity": 11,
        "serials": [
          "FT26-FT-1515-CAS-0001",
          "FT26-FT-1515-CAS-0002",
          "FT26-FT-1515-CAS-0003",
          "FT26-FT-1515-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "quantity": 11,
        "serials": [
          "FT26-FT-1515-IMP-0001",
          "FT26-FT-1515-IMP-0002",
          "FT26-FT-1515-IMP-0003",
          "FT26-FT-1515-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "quantity": 11,
        "serials": [
          "FT26-FT-1515-SHA-0001",
          "FT26-FT-1515-SHA-0002",
          "FT26-FT-1515-SHA-0003",
          "FT26-FT-1515-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "quantity": 11,
        "serials": [
          "FT26-FT-1515-MOT-0001",
          "FT26-FT-1515-MOT-0002",
          "FT26-FT-1515-MOT-0003",
          "FT26-FT-1515-MOT-0004"
        ]
      }
    ],
    "totalPieces": 50,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-05-21T00:00:00"
  },
  {
    "id": "DC-0028",
    "dcNumber": "DC-0028",
    "jwMoNumber": "PR-2026-0028",
    "jwPoNumber": "PO-2026-0028",
    "slipNumber": "JWS-PR-2026-0028",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-24",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-CA102-MOT",
        "itemName": "Motor Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-CA102-MOT-0001",
          "FT26-FT-CA102-MOT-0002",
          "FT26-FT-CA102-MOT-0003",
          "FT26-FT-CA102-MOT-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-CAS",
        "itemName": "Pump Casing",
        "quantity": 16,
        "serials": [
          "FT26-FT-1143L-CAS-0001",
          "FT26-FT-1143L-CAS-0002",
          "FT26-FT-1143L-CAS-0003",
          "FT26-FT-1143L-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-IMP",
        "itemName": "Impeller",
        "quantity": 16,
        "serials": [
          "FT26-FT-1143L-IMP-0001",
          "FT26-FT-1143L-IMP-0002",
          "FT26-FT-1143L-IMP-0003",
          "FT26-FT-1143L-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-SHA",
        "itemName": "Pump Shaft",
        "quantity": 16,
        "serials": [
          "FT26-FT-1143L-SHA-0001",
          "FT26-FT-1143L-SHA-0002",
          "FT26-FT-1143L-SHA-0003",
          "FT26-FT-1143L-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1143L-MOT",
        "itemName": "Motor Assembly",
        "quantity": 16,
        "serials": [
          "FT26-FT-1143L-MOT-0001",
          "FT26-FT-1143L-MOT-0002",
          "FT26-FT-1143L-MOT-0003",
          "FT26-FT-1143L-MOT-0004"
        ]
      }
    ],
    "totalPieces": 70,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-05-24T00:00:00"
  },
  {
    "id": "DC-0029",
    "dcNumber": "DC-0029",
    "jwMoNumber": "PR-2026-0029",
    "jwPoNumber": "PO-2026-0029",
    "slipNumber": "JWS-PR-2026-0029",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-27",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-WRA-CAS",
        "itemName": "Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-CAS-0001",
          "FT26-FT-WRA-CAS-0002",
          "FT26-FT-WRA-CAS-0003",
          "FT26-FT-WRA-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-CAS",
        "itemName": "Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-1115T-CAS-0001",
          "FT26-FT-1115T-CAS-0002",
          "FT26-FT-1115T-CAS-0003",
          "FT26-FT-1115T-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-IMP",
        "itemName": "Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-1115T-IMP-0001",
          "FT26-FT-1115T-IMP-0002",
          "FT26-FT-1115T-IMP-0003",
          "FT26-FT-1115T-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-SHA",
        "itemName": "Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-1115T-SHA-0001",
          "FT26-FT-1115T-SHA-0002",
          "FT26-FT-1115T-SHA-0003",
          "FT26-FT-1115T-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1115T-MOT",
        "itemName": "Motor Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-1115T-MOT-0001",
          "FT26-FT-1115T-MOT-0002",
          "FT26-FT-1115T-MOT-0003",
          "FT26-FT-1115T-MOT-0004"
        ]
      }
    ],
    "totalPieces": 30,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-05-27T00:00:00"
  },
  {
    "id": "DC-0030",
    "dcNumber": "DC-0030",
    "jwMoNumber": "PR-2026-0030",
    "jwPoNumber": "PO-2026-0030",
    "slipNumber": "JWS-PR-2026-0030",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-05-30",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-WRA-IMP",
        "itemName": "Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-IMP-0001",
          "FT26-FT-WRA-IMP-0002",
          "FT26-FT-WRA-IMP-0003",
          "FT26-FT-WRA-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-CAS",
        "itemName": "Pump Casing",
        "quantity": 4,
        "serials": [
          "FT26-FT-CA105-CAS-0001",
          "FT26-FT-CA105-CAS-0002",
          "FT26-FT-CA105-CAS-0003",
          "FT26-FT-CA105-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-IMP",
        "itemName": "Impeller",
        "quantity": 4,
        "serials": [
          "FT26-FT-CA105-IMP-0001",
          "FT26-FT-CA105-IMP-0002",
          "FT26-FT-CA105-IMP-0003",
          "FT26-FT-CA105-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-SHA",
        "itemName": "Pump Shaft",
        "quantity": 4,
        "serials": [
          "FT26-FT-CA105-SHA-0001",
          "FT26-FT-CA105-SHA-0002",
          "FT26-FT-CA105-SHA-0003",
          "FT26-FT-CA105-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-CA105-MOT",
        "itemName": "Motor Assembly",
        "quantity": 4,
        "serials": [
          "FT26-FT-CA105-MOT-0001",
          "FT26-FT-CA105-MOT-0002",
          "FT26-FT-CA105-MOT-0003",
          "FT26-FT-CA105-MOT-0004"
        ]
      }
    ],
    "totalPieces": 22,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-05-30T00:00:00"
  },
  {
    "id": "DC-0031",
    "dcNumber": "DC-0031",
    "jwMoNumber": "PR-2026-0031",
    "jwPoNumber": "PO-2026-0031",
    "slipNumber": "JWS-PR-2026-0031",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-06-02",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-WRA-SHA",
        "itemName": "Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-SHA-0001",
          "FT26-FT-WRA-SHA-0002",
          "FT26-FT-WRA-SHA-0003",
          "FT26-FT-WRA-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-CAS",
        "itemName": "Pump Casing",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-CAS-0001",
          "FT26-FT-CA102-CAS-0002",
          "FT26-FT-CA102-CAS-0003",
          "FT26-FT-CA102-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-IMP",
        "itemName": "Impeller",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-IMP-0001",
          "FT26-FT-CA102-IMP-0002",
          "FT26-FT-CA102-IMP-0003",
          "FT26-FT-CA102-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-SHA",
        "itemName": "Pump Shaft",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-SHA-0001",
          "FT26-FT-CA102-SHA-0002",
          "FT26-FT-CA102-SHA-0003",
          "FT26-FT-CA102-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-CA102-MOT",
        "itemName": "Motor Assembly",
        "quantity": 21,
        "serials": [
          "FT26-FT-CA102-MOT-0001",
          "FT26-FT-CA102-MOT-0002",
          "FT26-FT-CA102-MOT-0003",
          "FT26-FT-CA102-MOT-0004"
        ]
      }
    ],
    "totalPieces": 90,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-06-02T00:00:00"
  },
  {
    "id": "DC-0032",
    "dcNumber": "DC-0032",
    "jwMoNumber": "PR-2026-0032",
    "jwPoNumber": "PO-2026-0032",
    "slipNumber": "JWS-PR-2026-0032",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-06-05",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-WRA-MOT",
        "itemName": "Motor Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-MOT-0001",
          "FT26-FT-WRA-MOT-0002",
          "FT26-FT-WRA-MOT-0003",
          "FT26-FT-WRA-MOT-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-CAS",
        "itemName": "Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-CAS-0001",
          "FT26-FT-WRA-CAS-0002",
          "FT26-FT-WRA-CAS-0003",
          "FT26-FT-WRA-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-IMP",
        "itemName": "Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-IMP-0001",
          "FT26-FT-WRA-IMP-0002",
          "FT26-FT-WRA-IMP-0003",
          "FT26-FT-WRA-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-SHA",
        "itemName": "Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-SHA-0001",
          "FT26-FT-WRA-SHA-0002",
          "FT26-FT-WRA-SHA-0003",
          "FT26-FT-WRA-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-WRA-MOT",
        "itemName": "Motor Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-WRA-MOT-0001",
          "FT26-FT-WRA-MOT-0002",
          "FT26-FT-WRA-MOT-0003",
          "FT26-FT-WRA-MOT-0004"
        ]
      }
    ],
    "totalPieces": 30,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-06-05T00:00:00"
  },
  {
    "id": "DC-0033",
    "dcNumber": "DC-0033",
    "jwMoNumber": "PR-2026-0033",
    "jwPoNumber": "PO-2026-0033",
    "slipNumber": "JWS-PR-2026-0033",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-06-08",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-FSCMPM-CAS",
        "itemName": "Pump Casing",
        "quantity": 21,
        "serials": [
          "FT26-FT-FSCMPM-CAS-0001",
          "FT26-FT-FSCMPM-CAS-0002",
          "FT26-FT-FSCMPM-CAS-0003",
          "FT26-FT-FSCMPM-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-CAS",
        "itemName": "Pump Casing",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPM-CAS-0001",
          "FT26-FT-FSCMPM-CAS-0002",
          "FT26-FT-FSCMPM-CAS-0003",
          "FT26-FT-FSCMPM-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-ROT",
        "itemName": "Rotor Assembly",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPM-ROT-0001",
          "FT26-FT-FSCMPM-ROT-0002",
          "FT26-FT-FSCMPM-ROT-0003",
          "FT26-FT-FSCMPM-ROT-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-SLV",
        "itemName": "Sleeve Bearing",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPM-SLV-0001",
          "FT26-FT-FSCMPM-SLV-0002",
          "FT26-FT-FSCMPM-SLV-0003",
          "FT26-FT-FSCMPM-SLV-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPM-STA",
        "itemName": "Stator Assembly",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPM-STA-0001",
          "FT26-FT-FSCMPM-STA-0002",
          "FT26-FT-FSCMPM-STA-0003",
          "FT26-FT-FSCMPM-STA-0004"
        ]
      }
    ],
    "totalPieces": 85,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-06-08T00:00:00"
  },
  {
    "id": "DC-0034",
    "dcNumber": "DC-0034",
    "jwMoNumber": "PR-2026-0034",
    "jwPoNumber": "PO-2026-0034",
    "slipNumber": "JWS-PR-2026-0034",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-06-11",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-FSCMPM-ROT",
        "itemName": "Rotor Assembly",
        "quantity": 21,
        "serials": [
          "FT26-FT-FSCMPM-ROT-0001",
          "FT26-FT-FSCMPM-ROT-0002",
          "FT26-FT-FSCMPM-ROT-0003",
          "FT26-FT-FSCMPM-ROT-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-CAS",
        "itemName": "Pump Casing",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPS-CAS-0001",
          "FT26-FT-FSCMPS-CAS-0002",
          "FT26-FT-FSCMPS-CAS-0003",
          "FT26-FT-FSCMPS-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-ROT",
        "itemName": "Rotor Assembly",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPS-ROT-0001",
          "FT26-FT-FSCMPS-ROT-0002",
          "FT26-FT-FSCMPS-ROT-0003",
          "FT26-FT-FSCMPS-ROT-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-SLV",
        "itemName": "Sleeve Bearing",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPS-SLV-0001",
          "FT26-FT-FSCMPS-SLV-0002",
          "FT26-FT-FSCMPS-SLV-0003",
          "FT26-FT-FSCMPS-SLV-0004"
        ]
      },
      {
        "itemCode": "FT-FSCMPS-STA",
        "itemName": "Stator Assembly",
        "quantity": 16,
        "serials": [
          "FT26-FT-FSCMPS-STA-0001",
          "FT26-FT-FSCMPS-STA-0002",
          "FT26-FT-FSCMPS-STA-0003",
          "FT26-FT-FSCMPS-STA-0004"
        ]
      }
    ],
    "totalPieces": 85,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-06-11T00:00:00"
  },
  {
    "id": "DC-0035",
    "dcNumber": "DC-0035",
    "jwMoNumber": "PR-2026-0035",
    "jwPoNumber": "PO-2026-0035",
    "slipNumber": "JWS-PR-2026-0035",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-06-14",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "SENT",
    "lines": [
      {
        "itemCode": "FT-FSCMPM-SLV",
        "itemName": "Sleeve Bearing",
        "quantity": 21,
        "serials": [
          "FT26-FT-FSCMPM-SLV-0001",
          "FT26-FT-FSCMPM-SLV-0002",
          "FT26-FT-FSCMPM-SLV-0003",
          "FT26-FT-FSCMPM-SLV-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-CAS",
        "itemName": "Process Pump Casing",
        "quantity": 12,
        "serials": [
          "FT26-FT-FIPP-CAS-0001",
          "FT26-FT-FIPP-CAS-0002",
          "FT26-FT-FIPP-CAS-0003",
          "FT26-FT-FIPP-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-IMP",
        "itemName": "Process Pump Impeller",
        "quantity": 12,
        "serials": [
          "FT26-FT-FIPP-IMP-0001",
          "FT26-FT-FIPP-IMP-0002",
          "FT26-FT-FIPP-IMP-0003",
          "FT26-FT-FIPP-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-SHA",
        "itemName": "Process Pump Shaft",
        "quantity": 12,
        "serials": [
          "FT26-FT-FIPP-SHA-0001",
          "FT26-FT-FIPP-SHA-0002",
          "FT26-FT-FIPP-SHA-0003",
          "FT26-FT-FIPP-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FIPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "quantity": 12,
        "serials": [
          "FT26-FT-FIPP-SEAL-0001",
          "FT26-FT-FIPP-SEAL-0002",
          "FT26-FT-FIPP-SEAL-0003",
          "FT26-FT-FIPP-SEAL-0004"
        ]
      }
    ],
    "totalPieces": 69,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH03",
    "timestamp": "2026-06-14T00:00:00"
  },
  {
    "id": "DC-0036",
    "dcNumber": "DC-0036",
    "jwMoNumber": "PR-2026-0036",
    "jwPoNumber": "PO-2026-0036",
    "slipNumber": "JWS-PR-2026-0036",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-06-17",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-FSCMPM-STA",
        "itemName": "Stator Assembly",
        "quantity": 21,
        "serials": [
          "FT26-FT-FSCMPM-STA-0001",
          "FT26-FT-FSCMPM-STA-0002",
          "FT26-FT-FSCMPM-STA-0003",
          "FT26-FT-FSCMPM-STA-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-CAS",
        "itemName": "Process Pump Casing",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-CAS-0001",
          "FT26-FT-FAPP-CAS-0002",
          "FT26-FT-FAPP-CAS-0003",
          "FT26-FT-FAPP-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-IMP",
        "itemName": "Process Pump Impeller",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-IMP-0001",
          "FT26-FT-FAPP-IMP-0002",
          "FT26-FT-FAPP-IMP-0003",
          "FT26-FT-FAPP-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-SHA",
        "itemName": "Process Pump Shaft",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-SHA-0001",
          "FT26-FT-FAPP-SHA-0002",
          "FT26-FT-FAPP-SHA-0003",
          "FT26-FT-FAPP-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-FAPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "quantity": 6,
        "serials": [
          "FT26-FT-FAPP-SEAL-0001",
          "FT26-FT-FAPP-SEAL-0002",
          "FT26-FT-FAPP-SEAL-0003",
          "FT26-FT-FAPP-SEAL-0004"
        ]
      }
    ],
    "totalPieces": 45,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH01",
    "timestamp": "2026-06-17T00:00:00"
  },
  {
    "id": "DC-0037",
    "dcNumber": "DC-0037",
    "jwMoNumber": "PR-2026-0037",
    "jwPoNumber": "PO-2026-0037",
    "slipNumber": "JWS-PR-2026-0037",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "dispatchDate": "2026-06-20",
    "expectedReturnDate": "2026-03-25",
    "vehicleNumber": "KA-04-E-8821",
    "driverName": "Manjunath Gowda",
    "status": "CLOSED",
    "lines": [
      {
        "itemCode": "FT-FSCMPS-CAS",
        "itemName": "Pump Casing",
        "quantity": 4,
        "serials": [
          "FT26-FT-FSCMPS-CAS-0001",
          "FT26-FT-FSCMPS-CAS-0002",
          "FT26-FT-FSCMPS-CAS-0003",
          "FT26-FT-FSCMPS-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "quantity": 21,
        "serials": [
          "FT26-FT-1530-CAS-0001",
          "FT26-FT-1530-CAS-0002",
          "FT26-FT-1530-CAS-0003",
          "FT26-FT-1530-CAS-0004"
        ]
      },
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "quantity": 21,
        "serials": [
          "FT26-FT-1530-IMP-0001",
          "FT26-FT-1530-IMP-0002",
          "FT26-FT-1530-IMP-0003",
          "FT26-FT-1530-IMP-0004"
        ]
      },
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "quantity": 21,
        "serials": [
          "FT26-FT-1530-SHA-0001",
          "FT26-FT-1530-SHA-0002",
          "FT26-FT-1530-SHA-0003",
          "FT26-FT-1530-SHA-0004"
        ]
      },
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "quantity": 21,
        "serials": [
          "FT26-FT-1530-MOT-0001",
          "FT26-FT-1530-MOT-0002",
          "FT26-FT-1530-MOT-0003",
          "FT26-FT-1530-MOT-0004"
        ]
      }
    ],
    "totalPieces": 88,
    "remarks": "Illustrative receipt transaction linked to PO",
    "dispatchedBy": "WH02",
    "timestamp": "2026-06-20T00:00:00"
  }
];

export const INITIAL_JW_RETURNS = [
  {
    "id": "JWR-GRN-2026-0001",
    "returnNumber": "JWR-GRN-2026-0001",
    "dcNumber": "DC-0001",
    "jwMoNumber": "PR-2026-0001",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-04",
    "supplierDcIn": "DC-0001",
    "supplierInvoiceNo": "INV-0001",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1530-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1530-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-04T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0002",
    "returnNumber": "JWR-GRN-2026-0002",
    "dcNumber": "DC-0002",
    "jwMoNumber": "PR-2026-0002",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-07",
    "supplierDcIn": "DC-0002",
    "supplierInvoiceNo": "INV-0002",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1530-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1530-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-07T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0003",
    "returnNumber": "JWR-GRN-2026-0003",
    "dcNumber": "DC-0003",
    "jwMoNumber": "PR-2026-0003",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-10",
    "supplierDcIn": "DC-0003",
    "supplierInvoiceNo": "INV-0003",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1530-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1530-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-10T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0004",
    "returnNumber": "JWR-GRN-2026-0004",
    "dcNumber": "DC-0004",
    "jwMoNumber": "PR-2026-0004",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-13",
    "supplierDcIn": "DC-0004",
    "supplierInvoiceNo": "INV-0004",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1530-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1530-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-13T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0005",
    "returnNumber": "JWR-GRN-2026-0005",
    "dcNumber": "DC-0005",
    "jwMoNumber": "PR-2026-0005",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-16",
    "supplierDcIn": "DC-0005",
    "supplierInvoiceNo": "INV-0005",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1575-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1575-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-16T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0006",
    "returnNumber": "JWR-GRN-2026-0006",
    "dcNumber": "DC-0006",
    "jwMoNumber": "PR-2026-0006",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-19",
    "supplierDcIn": "DC-0006",
    "supplierInvoiceNo": "INV-0006",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1575-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1575-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-19T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0007",
    "returnNumber": "JWR-GRN-2026-0007",
    "dcNumber": "DC-0007",
    "jwMoNumber": "PR-2026-0007",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-22",
    "supplierDcIn": "DC-0007",
    "supplierInvoiceNo": "INV-0007",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1575-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1575-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-22T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0008",
    "returnNumber": "JWR-GRN-2026-0008",
    "dcNumber": "DC-0008",
    "jwMoNumber": "PR-2026-0008",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-25",
    "supplierDcIn": "DC-0008",
    "supplierInvoiceNo": "INV-0008",
    "sentQuantity": 6,
    "returnedQuantity": 6,
    "acceptedQuantity": 6,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1575-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1575-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-25T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0009",
    "returnNumber": "JWR-GRN-2026-0009",
    "dcNumber": "DC-0009",
    "jwMoNumber": "PR-2026-0009",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-28",
    "supplierDcIn": "DC-0009",
    "supplierInvoiceNo": "INV-0009",
    "sentQuantity": 16,
    "returnedQuantity": 16,
    "acceptedQuantity": 16,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1515-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1515-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-28T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0010",
    "returnNumber": "JWR-GRN-2026-0010",
    "dcNumber": "DC-0010",
    "jwMoNumber": "PR-2026-0010",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-03-31",
    "supplierDcIn": "DC-0010",
    "supplierInvoiceNo": "INV-0010",
    "sentQuantity": 28,
    "returnedQuantity": 28,
    "acceptedQuantity": 28,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1515-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1515-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-03-31T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0011",
    "returnNumber": "JWR-GRN-2026-0011",
    "dcNumber": "DC-0011",
    "jwMoNumber": "PR-2026-0011",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-03",
    "supplierDcIn": "DC-0011",
    "supplierInvoiceNo": "INV-0011",
    "sentQuantity": 40,
    "returnedQuantity": 40,
    "acceptedQuantity": 40,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1515-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1515-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-03T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0012",
    "returnNumber": "JWR-GRN-2026-0012",
    "dcNumber": "DC-0012",
    "jwMoNumber": "PR-2026-0012",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-06",
    "supplierDcIn": "DC-0012",
    "supplierInvoiceNo": "INV-0012",
    "sentQuantity": 40,
    "returnedQuantity": 40,
    "acceptedQuantity": 40,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1515-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1515-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-06T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0013",
    "returnNumber": "JWR-GRN-2026-0013",
    "dcNumber": "DC-0013",
    "jwMoNumber": "PR-2026-0013",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-09",
    "supplierDcIn": "DC-0013",
    "supplierInvoiceNo": "INV-0013",
    "sentQuantity": 55,
    "returnedQuantity": 55,
    "acceptedQuantity": 55,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1143L-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1143L-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-09T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0014",
    "returnNumber": "JWR-GRN-2026-0014",
    "dcNumber": "DC-0014",
    "jwMoNumber": "PR-2026-0014",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-12",
    "supplierDcIn": "DC-0014",
    "supplierInvoiceNo": "INV-0014",
    "sentQuantity": 55,
    "returnedQuantity": 55,
    "acceptedQuantity": 51,
    "rejectedQuantity": 4,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "PARTIAL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1143L-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1143L-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1575-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1575-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1575-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-12T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0015",
    "returnNumber": "JWR-GRN-2026-0015",
    "dcNumber": "DC-0015",
    "jwMoNumber": "PR-2026-0015",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-15",
    "supplierDcIn": "DC-0015",
    "supplierInvoiceNo": "INV-0015",
    "sentQuantity": 27,
    "returnedQuantity": 27,
    "acceptedQuantity": 27,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1143L-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1143L-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-15T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0016",
    "returnNumber": "JWR-GRN-2026-0016",
    "dcNumber": "DC-0016",
    "jwMoNumber": "PR-2026-0016",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-18",
    "supplierDcIn": "DC-0016",
    "supplierInvoiceNo": "INV-0016",
    "sentQuantity": 55,
    "returnedQuantity": 55,
    "acceptedQuantity": 55,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1143L-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1143L-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-18T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0017",
    "returnNumber": "JWR-GRN-2026-0017",
    "dcNumber": "DC-0017",
    "jwMoNumber": "PR-2026-0017",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-21",
    "supplierDcIn": "DC-0017",
    "supplierInvoiceNo": "INV-0017",
    "sentQuantity": 92,
    "returnedQuantity": 92,
    "acceptedQuantity": 92,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1115T-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1115T-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-21T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0018",
    "returnNumber": "JWR-GRN-2026-0018",
    "dcNumber": "DC-0018",
    "jwMoNumber": "PR-2026-0018",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-24",
    "supplierDcIn": "DC-0018",
    "supplierInvoiceNo": "INV-0018",
    "sentQuantity": 52,
    "returnedQuantity": 52,
    "acceptedQuantity": 52,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1115T-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1115T-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-24T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0019",
    "returnNumber": "JWR-GRN-2026-0019",
    "dcNumber": "DC-0019",
    "jwMoNumber": "PR-2026-0019",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-27",
    "supplierDcIn": "DC-0019",
    "supplierInvoiceNo": "INV-0019",
    "sentQuantity": 92,
    "returnedQuantity": 92,
    "acceptedQuantity": 92,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1115T-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1115T-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-27T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0020",
    "returnNumber": "JWR-GRN-2026-0020",
    "dcNumber": "DC-0020",
    "jwMoNumber": "PR-2026-0020",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-04-30",
    "supplierDcIn": "DC-0020",
    "supplierInvoiceNo": "INV-0020",
    "sentQuantity": 56,
    "returnedQuantity": 56,
    "acceptedQuantity": 56,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-1115T-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-1115T-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-04-30T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0021",
    "returnNumber": "JWR-GRN-2026-0021",
    "dcNumber": "DC-0021",
    "jwMoNumber": "PR-2026-0021",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-03",
    "supplierDcIn": "DC-0021",
    "supplierInvoiceNo": "INV-0021",
    "sentQuantity": 35,
    "returnedQuantity": 35,
    "acceptedQuantity": 31,
    "rejectedQuantity": 4,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "PARTIAL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA105-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA105-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-03T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0022",
    "returnNumber": "JWR-GRN-2026-0022",
    "dcNumber": "DC-0022",
    "jwMoNumber": "PR-2026-0022",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-06",
    "supplierDcIn": "DC-0022",
    "supplierInvoiceNo": "INV-0022",
    "sentQuantity": 55,
    "returnedQuantity": 55,
    "acceptedQuantity": 55,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA105-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA105-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-06T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0023",
    "returnNumber": "JWR-GRN-2026-0023",
    "dcNumber": "DC-0023",
    "jwMoNumber": "PR-2026-0023",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-09",
    "supplierDcIn": "DC-0023",
    "supplierInvoiceNo": "INV-0023",
    "sentQuantity": 95,
    "returnedQuantity": 95,
    "acceptedQuantity": 95,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA105-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA105-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-09T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0024",
    "returnNumber": "JWR-GRN-2026-0024",
    "dcNumber": "DC-0024",
    "jwMoNumber": "PR-2026-0024",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-12",
    "supplierDcIn": "DC-0024",
    "supplierInvoiceNo": "INV-0024",
    "sentQuantity": 75,
    "returnedQuantity": 75,
    "acceptedQuantity": 75,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA105-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA105-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-12T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0025",
    "returnNumber": "JWR-GRN-2026-0025",
    "dcNumber": "DC-0025",
    "jwMoNumber": "PR-2026-0025",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-15",
    "supplierDcIn": "DC-0025",
    "supplierInvoiceNo": "INV-0025",
    "sentQuantity": 54,
    "returnedQuantity": 54,
    "acceptedQuantity": 53,
    "rejectedQuantity": 1,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "PARTIAL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA102-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA102-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1530-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-15T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0026",
    "returnNumber": "JWR-GRN-2026-0026",
    "dcNumber": "DC-0026",
    "jwMoNumber": "PR-2026-0026",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-18",
    "supplierDcIn": "DC-0026",
    "supplierInvoiceNo": "INV-0026",
    "sentQuantity": 50,
    "returnedQuantity": 50,
    "acceptedQuantity": 49,
    "rejectedQuantity": 1,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "PARTIAL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA102-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA102-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1575-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1575-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-18T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0027",
    "returnNumber": "JWR-GRN-2026-0027",
    "dcNumber": "DC-0027",
    "jwMoNumber": "PR-2026-0027",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-21",
    "supplierDcIn": "DC-0027",
    "supplierInvoiceNo": "INV-0027",
    "sentQuantity": 50,
    "returnedQuantity": 50,
    "acceptedQuantity": 49,
    "rejectedQuantity": 1,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "PARTIAL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA102-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA102-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1515-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1515-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-21T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0028",
    "returnNumber": "JWR-GRN-2026-0028",
    "dcNumber": "DC-0028",
    "jwMoNumber": "PR-2026-0028",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-24",
    "supplierDcIn": "DC-0028",
    "supplierInvoiceNo": "INV-0028",
    "sentQuantity": 70,
    "returnedQuantity": 70,
    "acceptedQuantity": 65,
    "rejectedQuantity": 5,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "PARTIAL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-CA102-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-CA102-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1143L-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-CAS-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1143L-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-IMP-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1143L-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-SHA-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-1143L-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1143L-MOT-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-24T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0029",
    "returnNumber": "JWR-GRN-2026-0029",
    "dcNumber": "DC-0029",
    "jwMoNumber": "PR-2026-0029",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-27",
    "supplierDcIn": "DC-0029",
    "supplierInvoiceNo": "INV-0029",
    "sentQuantity": 30,
    "returnedQuantity": 30,
    "acceptedQuantity": 30,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-WRA-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-WRA-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1115T-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-27T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0030",
    "returnNumber": "JWR-GRN-2026-0030",
    "dcNumber": "DC-0030",
    "jwMoNumber": "PR-2026-0030",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-05-30",
    "supplierDcIn": "DC-0030",
    "supplierInvoiceNo": "INV-0030",
    "sentQuantity": 22,
    "returnedQuantity": 22,
    "acceptedQuantity": 22,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-WRA-IMP",
    "outputItemName": "Impeller",
    "returnedPieces": [
      {
        "serial": "FT26-FT-WRA-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA105-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-05-30T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0031",
    "returnNumber": "JWR-GRN-2026-0031",
    "dcNumber": "DC-0031",
    "jwMoNumber": "PR-2026-0031",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-06-02",
    "supplierDcIn": "DC-0031",
    "supplierInvoiceNo": "INV-0031",
    "sentQuantity": 90,
    "returnedQuantity": 90,
    "acceptedQuantity": 90,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-WRA-SHA",
    "outputItemName": "Pump Shaft",
    "returnedPieces": [
      {
        "serial": "FT26-FT-WRA-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-CA102-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-06-02T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0032",
    "returnNumber": "JWR-GRN-2026-0032",
    "dcNumber": "DC-0032",
    "jwMoNumber": "PR-2026-0032",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-06-05",
    "supplierDcIn": "DC-0032",
    "supplierInvoiceNo": "INV-0032",
    "sentQuantity": 30,
    "returnedQuantity": 30,
    "acceptedQuantity": 30,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-WRA-MOT",
    "outputItemName": "Motor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-WRA-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-WRA-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-06-05T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0033",
    "returnNumber": "JWR-GRN-2026-0033",
    "dcNumber": "DC-0033",
    "jwMoNumber": "PR-2026-0033",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-06-08",
    "supplierDcIn": "DC-0033",
    "supplierInvoiceNo": "INV-0033",
    "sentQuantity": 85,
    "returnedQuantity": 85,
    "acceptedQuantity": 85,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-FSCMPM-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-FSCMPM-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-06-08T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0034",
    "returnNumber": "JWR-GRN-2026-0034",
    "dcNumber": "DC-0034",
    "jwMoNumber": "PR-2026-0034",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-06-11",
    "supplierDcIn": "DC-0034",
    "supplierInvoiceNo": "INV-0034",
    "sentQuantity": 85,
    "returnedQuantity": 85,
    "acceptedQuantity": 85,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-FSCMPM-ROT",
    "outputItemName": "Rotor Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-FSCMPM-ROT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-ROT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-ROT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-SLV-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-STA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-06-11T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0035",
    "returnNumber": "JWR-GRN-2026-0035",
    "dcNumber": "DC-0035",
    "jwMoNumber": "PR-2026-0035",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-06-14",
    "supplierDcIn": "DC-0035",
    "supplierInvoiceNo": "INV-0035",
    "sentQuantity": 69,
    "returnedQuantity": 69,
    "acceptedQuantity": 65,
    "rejectedQuantity": 4,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "PARTIAL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-FSCMPM-SLV",
    "outputItemName": "Sleeve Bearing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-FSCMPM-SLV-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-SLV-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-CAS-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-IMP-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SHA-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FIPP-SEAL-REJ-01",
        "result": "RJST",
        "rackAssigned": "Q01-R01-B01",
        "defectReason": "Dimensional variation / failed incoming inspection",
        "stopFlag": true,
        "dispositionApproved": false
      }
    ],
    "receivedBy": "WH03",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-06-14T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0036",
    "returnNumber": "JWR-GRN-2026-0036",
    "dcNumber": "DC-0036",
    "jwMoNumber": "PR-2026-0036",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-06-17",
    "supplierDcIn": "DC-0036",
    "supplierInvoiceNo": "INV-0036",
    "sentQuantity": 45,
    "returnedQuantity": 45,
    "acceptedQuantity": 45,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-FSCMPM-STA",
    "outputItemName": "Stator Assembly",
    "returnedPieces": [
      {
        "serial": "FT26-FT-FSCMPM-STA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPM-STA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FAPP-SEAL-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH01",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-06-17T00:00:00"
  },
  {
    "id": "JWR-GRN-2026-0037",
    "returnNumber": "JWR-GRN-2026-0037",
    "dcNumber": "DC-0037",
    "jwMoNumber": "PR-2026-0037",
    "vendorId": "VEN002",
    "vendorName": "Apex Mechanical Works",
    "returnDate": "2026-06-20",
    "supplierDcIn": "DC-0037",
    "supplierInvoiceNo": "INV-0037",
    "sentQuantity": 88,
    "returnedQuantity": 88,
    "acceptedQuantity": 88,
    "rejectedQuantity": 0,
    "reworkQuantity": 0,
    "pendingQuantity": 0,
    "reconciliationStatus": "FULL_MATCH",
    "status": "IQC_COMPLETED",
    "outputItemCode": "FT-FSCMPS-CAS",
    "outputItemName": "Pump Casing",
    "returnedPieces": [
      {
        "serial": "FT26-FT-FSCMPS-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-FSCMPS-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-CAS-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0001",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0002",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0003",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-IMP-0004",
        "result": "OKST",
        "rackAssigned": "RCK-A-02",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-SHA-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0001",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0002",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0003",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      },
      {
        "serial": "FT26-FT-1530-MOT-0004",
        "result": "OKST",
        "rackAssigned": "RCK-B-01",
        "putawayDone": true
      }
    ],
    "receivedBy": "WH02",
    "inspectedBy": "Deepak Quality Lead",
    "timestamp": "2026-06-20T00:00:00"
  }
];

export const INITIAL_GENEALOGIES = [
  {
    "id": "SER0001",
    "outputSerial": "FT26-FT-1530-CAS-0001",
    "itemCode": "FT-1530-CAS",
    "itemName": "Pump Casing",
    "parents": [
      {
        "itemCode": "FT-1530-CAS",
        "serial": "FT26-FT-1530-CAS-0001",
        "rack": "RACK-01-A"
      }
    ],
    "mo": "BOM0001",
    "grnNumber": "GRN0001",
    "poNumber": "PO0001",
    "assembledAt": "2026-03-04",
    "status": "RJST",
    "targetRack": "RACK-01-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0002",
    "outputSerial": "FT26-FT-1530-IMP-0002",
    "itemCode": "FT-1530-IMP",
    "itemName": "Impeller",
    "parents": [
      {
        "itemCode": "FT-1530-IMP",
        "serial": "FT26-FT-1530-IMP-0002",
        "rack": "RACK-02-A"
      }
    ],
    "mo": "BOM0001",
    "grnNumber": "GRN0001",
    "poNumber": "PO0001",
    "assembledAt": "2026-03-04",
    "status": "OKST",
    "targetRack": "RACK-02-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0003",
    "outputSerial": "FT26-FT-1530-SHA-0003",
    "itemCode": "FT-1530-SHA",
    "itemName": "Pump Shaft",
    "parents": [
      {
        "itemCode": "FT-1530-SHA",
        "serial": "FT26-FT-1530-SHA-0003",
        "rack": "RACK-01-A"
      }
    ],
    "mo": "BOM0001",
    "grnNumber": "GRN0001",
    "poNumber": "PO0001",
    "assembledAt": "2026-03-04",
    "status": "OKST",
    "targetRack": "RACK-01-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0004",
    "outputSerial": "FT26-FT-1530-MOT-0004",
    "itemCode": "FT-1530-MOT",
    "itemName": "Motor Assembly",
    "parents": [
      {
        "itemCode": "FT-1530-MOT",
        "serial": "FT26-FT-1530-MOT-0004",
        "rack": "RACK-02-A"
      }
    ],
    "mo": "BOM0001",
    "grnNumber": "GRN0001",
    "poNumber": "PO0001",
    "assembledAt": "2026-03-04",
    "status": "RJST",
    "targetRack": "RACK-02-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0005",
    "outputSerial": "FT26-FT-1575-CAS-0005",
    "itemCode": "FT-1575-CAS",
    "itemName": "Pump Casing",
    "parents": [
      {
        "itemCode": "FT-1575-CAS",
        "serial": "FT26-FT-1575-CAS-0005",
        "rack": "RACK-01-A"
      }
    ],
    "mo": "BOM0007",
    "grnNumber": "GRN0002",
    "poNumber": "PO0002",
    "assembledAt": "2026-03-07",
    "status": "OKST",
    "targetRack": "RACK-01-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0006",
    "outputSerial": "FT26-FT-1575-IMP-0006",
    "itemCode": "FT-1575-IMP",
    "itemName": "Impeller",
    "parents": [
      {
        "itemCode": "FT-1575-IMP",
        "serial": "FT26-FT-1575-IMP-0006",
        "rack": "RACK-02-A"
      }
    ],
    "mo": "BOM0007",
    "grnNumber": "GRN0002",
    "poNumber": "PO0002",
    "assembledAt": "2026-03-07",
    "status": "OKST",
    "targetRack": "RACK-02-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0007",
    "outputSerial": "FT26-FT-1575-SHA-0007",
    "itemCode": "FT-1575-SHA",
    "itemName": "Pump Shaft",
    "parents": [
      {
        "itemCode": "FT-1575-SHA",
        "serial": "FT26-FT-1575-SHA-0007",
        "rack": "RACK-01-A"
      }
    ],
    "mo": "BOM0007",
    "grnNumber": "GRN0002",
    "poNumber": "PO0002",
    "assembledAt": "2026-03-07",
    "status": "RJST",
    "targetRack": "RACK-01-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0008",
    "outputSerial": "FT26-FT-1575-MOT-0008",
    "itemCode": "FT-1575-MOT",
    "itemName": "Motor Assembly",
    "parents": [
      {
        "itemCode": "FT-1575-MOT",
        "serial": "FT26-FT-1575-MOT-0008",
        "rack": "RACK-02-A"
      }
    ],
    "mo": "BOM0007",
    "grnNumber": "GRN0002",
    "poNumber": "PO0002",
    "assembledAt": "2026-03-07",
    "status": "OKST",
    "targetRack": "RACK-02-A",
    "remarks": "Sample serial trace record"
  },
  {
    "id": "SER0009",
    "outputSerial": "FT26-FT-1515-CAS-0009",
    "itemCode": "FT-1515-CAS",
    "itemName": "Pump Casing",
    "parents": [
      {
        "itemCode": "FT-1515-CAS",
        "serial": "FT26-FT-1515-CAS-0009",
        "rack": "RACK-01-A"
      }
    ],
    "mo": "BOM0013",
    "grnNumber": "GRN0003",
    "poNumber": "PO0003",
    "assembledAt": "2026-03-10",
    "status": "OKST",
    "targetRack": "RACK-01-A",
    "remarks": "Sample serial trace record"
  }
];

export const INITIAL_MANUFACTURING_ORDERS = [
  {
    "id": "PR-2026-0001",
    "moNumber": "PR-2026-0001",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-1530-ASM",
    "bomNumber": "BOM0001",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0001",
        "grnNumber": "GRN-2026-0001"
      },
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0002",
        "grnNumber": "GRN-2026-0002"
      },
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0003",
        "grnNumber": "GRN-2026-0003"
      },
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0004",
        "grnNumber": "GRN-2026-0004"
      }
    ]
  },
  {
    "id": "PR-2026-0002",
    "moNumber": "PR-2026-0002",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-1115T-ASM",
    "bomNumber": "BOM0025",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-02-02",
    "plannedCompletionDate": "2026-02-16",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP006",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0005",
        "grnNumber": "GRN-2026-0005"
      },
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0006",
        "grnNumber": "GRN-2026-0006"
      },
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0007",
        "grnNumber": "GRN-2026-0007"
      },
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0008",
        "grnNumber": "GRN-2026-0008"
      }
    ]
  },
  {
    "id": "PR-2026-0003",
    "moNumber": "PR-2026-0003",
    "productModel": "Canned Motor Pump Assembly",
    "productCode": "FT-FSCMPM-ASM",
    "bomNumber": "BOM0049",
    "targetQuantity": 15,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-03-02",
    "plannedCompletionDate": "2026-03-16",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0009",
        "grnNumber": "GRN-2026-0009"
      },
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0010",
        "grnNumber": "GRN-2026-0010"
      },
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "required": 16,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0011",
        "grnNumber": "GRN-2026-0011"
      },
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0012",
        "grnNumber": "GRN-2026-0012"
      }
    ]
  },
  {
    "id": "PR-2026-0004",
    "moNumber": "PR-2026-0004",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-1530-ASM",
    "bomNumber": "BOM0001",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-03-30",
    "plannedCompletionDate": "2026-04-13",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP006",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1143L-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0013",
        "grnNumber": "GRN-2026-0013"
      },
      {
        "itemCode": "FT-1143L-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0014",
        "grnNumber": "GRN-2026-0014"
      },
      {
        "itemCode": "FT-1143L-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0015",
        "grnNumber": "GRN-2026-0015"
      },
      {
        "itemCode": "FT-1143L-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0016",
        "grnNumber": "GRN-2026-0016"
      }
    ]
  },
  {
    "id": "PR-2026-0005",
    "moNumber": "PR-2026-0005",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-1115T-ASM",
    "bomNumber": "BOM0025",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-04-27",
    "plannedCompletionDate": "2026-05-11",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1115T-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0017",
        "grnNumber": "GRN-2026-0017"
      },
      {
        "itemCode": "FT-1115T-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0018",
        "grnNumber": "GRN-2026-0018"
      },
      {
        "itemCode": "FT-1115T-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0019",
        "grnNumber": "GRN-2026-0019"
      },
      {
        "itemCode": "FT-1115T-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0020",
        "grnNumber": "GRN-2026-0020"
      }
    ]
  },
  {
    "id": "PR-2026-0006",
    "moNumber": "PR-2026-0006",
    "productModel": "Canned Motor Pump Assembly",
    "productCode": "FT-FSCMPM-ASM",
    "bomNumber": "BOM0049",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-05-25",
    "plannedCompletionDate": "2026-06-08",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP006",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-CA105-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0021",
        "grnNumber": "GRN-2026-0021"
      },
      {
        "itemCode": "FT-CA105-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0022",
        "grnNumber": "GRN-2026-0022"
      },
      {
        "itemCode": "FT-CA105-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0023",
        "grnNumber": "GRN-2026-0023"
      },
      {
        "itemCode": "FT-CA105-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0024",
        "grnNumber": "GRN-2026-0024"
      }
    ]
  },
  {
    "id": "PR-2026-0007",
    "moNumber": "PR-2026-0007",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-1530-ASM",
    "bomNumber": "BOM0001",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-06-22",
    "plannedCompletionDate": "2026-07-06",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-CA102-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0025",
        "grnNumber": "GRN-2026-0025"
      },
      {
        "itemCode": "FT-CA102-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0026",
        "grnNumber": "GRN-2026-0026"
      },
      {
        "itemCode": "FT-CA102-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0027",
        "grnNumber": "GRN-2026-0027"
      },
      {
        "itemCode": "FT-CA102-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0028",
        "grnNumber": "GRN-2026-0028"
      }
    ]
  },
  {
    "id": "PR-2026-0008",
    "moNumber": "PR-2026-0008",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-1115T-ASM",
    "bomNumber": "BOM0025",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-07-20",
    "plannedCompletionDate": "2026-08-03",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP006",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-WRA-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0029",
        "grnNumber": "GRN-2026-0029"
      },
      {
        "itemCode": "FT-WRA-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0030",
        "grnNumber": "GRN-2026-0030"
      },
      {
        "itemCode": "FT-WRA-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0031",
        "grnNumber": "GRN-2026-0031"
      },
      {
        "itemCode": "FT-WRA-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0032",
        "grnNumber": "GRN-2026-0032"
      }
    ]
  },
  {
    "id": "PR-2026-0009",
    "moNumber": "PR-2026-0009",
    "productModel": "Canned Motor Pump Assembly",
    "productCode": "FT-FSCMPM-ASM",
    "bomNumber": "BOM0049",
    "targetQuantity": 20,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-08-17",
    "plannedCompletionDate": "2026-08-31",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FSCMPM-CAS",
        "itemName": "Pump Casing",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0033",
        "grnNumber": "GRN-2026-0033"
      },
      {
        "itemCode": "FT-FSCMPM-ROT",
        "itemName": "Rotor Assembly",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0034",
        "grnNumber": "GRN-2026-0034"
      },
      {
        "itemCode": "FT-FSCMPM-SLV",
        "itemName": "Sleeve Bearing",
        "required": 21,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0035",
        "grnNumber": "GRN-2026-0035"
      },
      {
        "itemCode": "FT-FSCMPM-STA",
        "itemName": "Stator Assembly",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0036",
        "grnNumber": "GRN-2026-0036"
      }
    ]
  },
  {
    "id": "PR-2026-0010",
    "moNumber": "PR-2026-0010",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-1530-ASM",
    "bomNumber": "BOM0001",
    "targetQuantity": 5,
    "completedQuantity": 5,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 1,
    "directCount": 3,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-09-14",
    "plannedCompletionDate": "2026-09-28",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP006",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FSCMPS-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0037",
        "grnNumber": "GRN-2026-0037"
      },
      {
        "itemCode": "FT-FSCMPS-ROT",
        "itemName": "Rotor Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FSCMPS-SLV",
        "itemName": "Sleeve Bearing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FSCMPS-STA",
        "itemName": "Stator Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0011",
    "moNumber": "PR-2026-0011",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0011",
    "bomNumber": "BOM0011",
    "targetQuantity": 5,
    "completedQuantity": 5,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 0,
    "directCount": 4,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FIPP-CAS",
        "itemName": "Process Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-IMP",
        "itemName": "Process Pump Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-SHA",
        "itemName": "Process Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0012",
    "moNumber": "PR-2026-0012",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0012",
    "bomNumber": "BOM0012",
    "targetQuantity": 5,
    "completedQuantity": 5,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 0,
    "directCount": 4,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FAPP-CAS",
        "itemName": "Process Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-IMP",
        "itemName": "Process Pump Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-SHA",
        "itemName": "Process Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0013",
    "moNumber": "PR-2026-0013",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0013",
    "bomNumber": "BOM0013",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0001",
        "grnNumber": "GRN-2026-0001"
      },
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0002",
        "grnNumber": "GRN-2026-0002"
      },
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0003",
        "grnNumber": "GRN-2026-0003"
      },
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0004",
        "grnNumber": "GRN-2026-0004"
      }
    ]
  },
  {
    "id": "PR-2026-0014",
    "moNumber": "PR-2026-0014",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0014",
    "bomNumber": "BOM0014",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0005",
        "grnNumber": "GRN-2026-0005"
      },
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0006",
        "grnNumber": "GRN-2026-0006"
      },
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0007",
        "grnNumber": "GRN-2026-0007"
      },
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0008",
        "grnNumber": "GRN-2026-0008"
      }
    ]
  },
  {
    "id": "PR-2026-0015",
    "moNumber": "PR-2026-0015",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0015",
    "bomNumber": "BOM0015",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0009",
        "grnNumber": "GRN-2026-0009"
      },
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0010",
        "grnNumber": "GRN-2026-0010"
      },
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0011",
        "grnNumber": "GRN-2026-0011"
      },
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0012",
        "grnNumber": "GRN-2026-0012"
      }
    ]
  },
  {
    "id": "PR-2026-0016",
    "moNumber": "PR-2026-0016",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0016",
    "bomNumber": "BOM0016",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1143L-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0013",
        "grnNumber": "GRN-2026-0013"
      },
      {
        "itemCode": "FT-1143L-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0014",
        "grnNumber": "GRN-2026-0014"
      },
      {
        "itemCode": "FT-1143L-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0015",
        "grnNumber": "GRN-2026-0015"
      },
      {
        "itemCode": "FT-1143L-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0016",
        "grnNumber": "GRN-2026-0016"
      }
    ]
  },
  {
    "id": "PR-2026-0017",
    "moNumber": "PR-2026-0017",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0017",
    "bomNumber": "BOM0017",
    "targetQuantity": 20,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1115T-CAS",
        "itemName": "Pump Casing",
        "required": 21,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0017",
        "grnNumber": "GRN-2026-0017"
      },
      {
        "itemCode": "FT-1115T-IMP",
        "itemName": "Impeller",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0018",
        "grnNumber": "GRN-2026-0018"
      },
      {
        "itemCode": "FT-1115T-SHA",
        "itemName": "Pump Shaft",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0019",
        "grnNumber": "GRN-2026-0019"
      },
      {
        "itemCode": "FT-1115T-MOT",
        "itemName": "Motor Assembly",
        "required": 21,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0020",
        "grnNumber": "GRN-2026-0020"
      }
    ]
  },
  {
    "id": "PR-2026-0018",
    "moNumber": "PR-2026-0018",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0018",
    "bomNumber": "BOM0018",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-CA105-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0021",
        "grnNumber": "GRN-2026-0021"
      },
      {
        "itemCode": "FT-CA105-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0022",
        "grnNumber": "GRN-2026-0022"
      },
      {
        "itemCode": "FT-CA105-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0023",
        "grnNumber": "GRN-2026-0023"
      },
      {
        "itemCode": "FT-CA105-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0024",
        "grnNumber": "GRN-2026-0024"
      }
    ]
  },
  {
    "id": "PR-2026-0019",
    "moNumber": "PR-2026-0019",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0019",
    "bomNumber": "BOM0019",
    "targetQuantity": 20,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-CA102-CAS",
        "itemName": "Pump Casing",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0025",
        "grnNumber": "GRN-2026-0025"
      },
      {
        "itemCode": "FT-CA102-IMP",
        "itemName": "Impeller",
        "required": 21,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0026",
        "grnNumber": "GRN-2026-0026"
      },
      {
        "itemCode": "FT-CA102-SHA",
        "itemName": "Pump Shaft",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0027",
        "grnNumber": "GRN-2026-0027"
      },
      {
        "itemCode": "FT-CA102-MOT",
        "itemName": "Motor Assembly",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0028",
        "grnNumber": "GRN-2026-0028"
      }
    ]
  },
  {
    "id": "PR-2026-0020",
    "moNumber": "PR-2026-0020",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0020",
    "bomNumber": "BOM0020",
    "targetQuantity": 15,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-WRA-CAS",
        "itemName": "Pump Casing",
        "required": 16,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0029",
        "grnNumber": "GRN-2026-0029"
      },
      {
        "itemCode": "FT-WRA-IMP",
        "itemName": "Impeller",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0030",
        "grnNumber": "GRN-2026-0030"
      },
      {
        "itemCode": "FT-WRA-SHA",
        "itemName": "Pump Shaft",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0031",
        "grnNumber": "GRN-2026-0031"
      },
      {
        "itemCode": "FT-WRA-MOT",
        "itemName": "Motor Assembly",
        "required": 16,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0032",
        "grnNumber": "GRN-2026-0032"
      }
    ]
  },
  {
    "id": "PR-2026-0021",
    "moNumber": "PR-2026-0021",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0021",
    "bomNumber": "BOM0021",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FSCMPM-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0033",
        "grnNumber": "GRN-2026-0033"
      },
      {
        "itemCode": "FT-FSCMPM-ROT",
        "itemName": "Rotor Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0034",
        "grnNumber": "GRN-2026-0034"
      },
      {
        "itemCode": "FT-FSCMPM-SLV",
        "itemName": "Sleeve Bearing",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0035",
        "grnNumber": "GRN-2026-0035"
      },
      {
        "itemCode": "FT-FSCMPM-STA",
        "itemName": "Stator Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0036",
        "grnNumber": "GRN-2026-0036"
      }
    ]
  },
  {
    "id": "PR-2026-0022",
    "moNumber": "PR-2026-0022",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0022",
    "bomNumber": "BOM0022",
    "targetQuantity": 10,
    "completedQuantity": 10,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 1,
    "directCount": 3,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FSCMPS-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0037",
        "grnNumber": "GRN-2026-0037"
      },
      {
        "itemCode": "FT-FSCMPS-ROT",
        "itemName": "Rotor Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FSCMPS-SLV",
        "itemName": "Sleeve Bearing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FSCMPS-STA",
        "itemName": "Stator Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0023",
    "moNumber": "PR-2026-0023",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0023",
    "bomNumber": "BOM0023",
    "targetQuantity": 20,
    "completedQuantity": 20,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 0,
    "directCount": 4,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FIPP-CAS",
        "itemName": "Process Pump Casing",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-IMP",
        "itemName": "Process Pump Impeller",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-SHA",
        "itemName": "Process Pump Shaft",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0024",
    "moNumber": "PR-2026-0024",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0024",
    "bomNumber": "BOM0024",
    "targetQuantity": 15,
    "completedQuantity": 15,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 0,
    "directCount": 4,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FAPP-CAS",
        "itemName": "Process Pump Casing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-IMP",
        "itemName": "Process Pump Impeller",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-SHA",
        "itemName": "Process Pump Shaft",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0025",
    "moNumber": "PR-2026-0025",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0025",
    "bomNumber": "BOM0025",
    "targetQuantity": 15,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0001",
        "grnNumber": "GRN-2026-0001"
      },
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "required": 16,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0002",
        "grnNumber": "GRN-2026-0002"
      },
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0003",
        "grnNumber": "GRN-2026-0003"
      },
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0004",
        "grnNumber": "GRN-2026-0004"
      }
    ]
  },
  {
    "id": "PR-2026-0026",
    "moNumber": "PR-2026-0026",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0026",
    "bomNumber": "BOM0026",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0005",
        "grnNumber": "GRN-2026-0005"
      },
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0006",
        "grnNumber": "GRN-2026-0006"
      },
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0007",
        "grnNumber": "GRN-2026-0007"
      },
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0008",
        "grnNumber": "GRN-2026-0008"
      }
    ]
  },
  {
    "id": "PR-2026-0027",
    "moNumber": "PR-2026-0027",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0027",
    "bomNumber": "BOM0027",
    "targetQuantity": 10,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0009",
        "grnNumber": "GRN-2026-0009"
      },
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0010",
        "grnNumber": "GRN-2026-0010"
      },
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "required": 11,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0011",
        "grnNumber": "GRN-2026-0011"
      },
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "required": 11,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0012",
        "grnNumber": "GRN-2026-0012"
      }
    ]
  },
  {
    "id": "PR-2026-0028",
    "moNumber": "PR-2026-0028",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0028",
    "bomNumber": "BOM0028",
    "targetQuantity": 15,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1143L-CAS",
        "itemName": "Pump Casing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0013",
        "grnNumber": "GRN-2026-0013"
      },
      {
        "itemCode": "FT-1143L-IMP",
        "itemName": "Impeller",
        "required": 16,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0014",
        "grnNumber": "GRN-2026-0014"
      },
      {
        "itemCode": "FT-1143L-SHA",
        "itemName": "Pump Shaft",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0015",
        "grnNumber": "GRN-2026-0015"
      },
      {
        "itemCode": "FT-1143L-MOT",
        "itemName": "Motor Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0016",
        "grnNumber": "GRN-2026-0016"
      }
    ]
  },
  {
    "id": "PR-2026-0029",
    "moNumber": "PR-2026-0029",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0029",
    "bomNumber": "BOM0029",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1115T-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0017",
        "grnNumber": "GRN-2026-0017"
      },
      {
        "itemCode": "FT-1115T-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0018",
        "grnNumber": "GRN-2026-0018"
      },
      {
        "itemCode": "FT-1115T-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0019",
        "grnNumber": "GRN-2026-0019"
      },
      {
        "itemCode": "FT-1115T-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0020",
        "grnNumber": "GRN-2026-0020"
      }
    ]
  },
  {
    "id": "PR-2026-0030",
    "moNumber": "PR-2026-0030",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0030",
    "bomNumber": "BOM0030",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-CA105-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0021",
        "grnNumber": "GRN-2026-0021"
      },
      {
        "itemCode": "FT-CA105-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0022",
        "grnNumber": "GRN-2026-0022"
      },
      {
        "itemCode": "FT-CA105-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0023",
        "grnNumber": "GRN-2026-0023"
      },
      {
        "itemCode": "FT-CA105-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0024",
        "grnNumber": "GRN-2026-0024"
      }
    ]
  },
  {
    "id": "PR-2026-0031",
    "moNumber": "PR-2026-0031",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0031",
    "bomNumber": "BOM0031",
    "targetQuantity": 20,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-CA102-CAS",
        "itemName": "Pump Casing",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0025",
        "grnNumber": "GRN-2026-0025"
      },
      {
        "itemCode": "FT-CA102-IMP",
        "itemName": "Impeller",
        "required": 21,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0026",
        "grnNumber": "GRN-2026-0026"
      },
      {
        "itemCode": "FT-CA102-SHA",
        "itemName": "Pump Shaft",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0027",
        "grnNumber": "GRN-2026-0027"
      },
      {
        "itemCode": "FT-CA102-MOT",
        "itemName": "Motor Assembly",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0028",
        "grnNumber": "GRN-2026-0028"
      }
    ]
  },
  {
    "id": "PR-2026-0032",
    "moNumber": "PR-2026-0032",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0032",
    "bomNumber": "BOM0032",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-WRA-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0029",
        "grnNumber": "GRN-2026-0029"
      },
      {
        "itemCode": "FT-WRA-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0030",
        "grnNumber": "GRN-2026-0030"
      },
      {
        "itemCode": "FT-WRA-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0031",
        "grnNumber": "GRN-2026-0031"
      },
      {
        "itemCode": "FT-WRA-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0032",
        "grnNumber": "GRN-2026-0032"
      }
    ]
  },
  {
    "id": "PR-2026-0033",
    "moNumber": "PR-2026-0033",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0033",
    "bomNumber": "BOM0033",
    "targetQuantity": 15,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FSCMPM-CAS",
        "itemName": "Pump Casing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0033",
        "grnNumber": "GRN-2026-0033"
      },
      {
        "itemCode": "FT-FSCMPM-ROT",
        "itemName": "Rotor Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0034",
        "grnNumber": "GRN-2026-0034"
      },
      {
        "itemCode": "FT-FSCMPM-SLV",
        "itemName": "Sleeve Bearing",
        "required": 16,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0035",
        "grnNumber": "GRN-2026-0035"
      },
      {
        "itemCode": "FT-FSCMPM-STA",
        "itemName": "Stator Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0036",
        "grnNumber": "GRN-2026-0036"
      }
    ]
  },
  {
    "id": "PR-2026-0034",
    "moNumber": "PR-2026-0034",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0034",
    "bomNumber": "BOM0034",
    "targetQuantity": 15,
    "completedQuantity": 15,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 1,
    "directCount": 3,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FSCMPS-CAS",
        "itemName": "Pump Casing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0037",
        "grnNumber": "GRN-2026-0037"
      },
      {
        "itemCode": "FT-FSCMPS-ROT",
        "itemName": "Rotor Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FSCMPS-SLV",
        "itemName": "Sleeve Bearing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FSCMPS-STA",
        "itemName": "Stator Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0035",
    "moNumber": "PR-2026-0035",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0035",
    "bomNumber": "BOM0035",
    "targetQuantity": 15,
    "completedQuantity": 15,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 0,
    "directCount": 4,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FIPP-CAS",
        "itemName": "Process Pump Casing",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-IMP",
        "itemName": "Process Pump Impeller",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-SHA",
        "itemName": "Process Pump Shaft",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FIPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "required": 16,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0036",
    "moNumber": "PR-2026-0036",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0036",
    "bomNumber": "BOM0036",
    "targetQuantity": 5,
    "completedQuantity": 5,
    "status": "IN_PROGRESS",
    "readinessStatus": "GREEN",
    "jwDoneCount": 0,
    "directCount": 4,
    "jwPendingCount": 0,
    "totalComponents": 4,
    "readyForProductionCount": 4,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-FAPP-CAS",
        "itemName": "Process Pump Casing",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-IMP",
        "itemName": "Process Pump Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-SHA",
        "itemName": "Process Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      },
      {
        "itemCode": "FT-FAPP-SEAL",
        "itemName": "Mechanical Seal Assembly",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "DIRECT_STORES",
        "materialSourceLabel": "Direct In-House Stock",
        "isJobWorkDone": false,
        "isDirectMaterial": true,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": null,
        "grnNumber": null
      }
    ]
  },
  {
    "id": "PR-2026-0037",
    "moNumber": "PR-2026-0037",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0037",
    "bomNumber": "BOM0037",
    "targetQuantity": 20,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1530-CAS",
        "itemName": "Pump Casing",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0001",
        "grnNumber": "GRN-2026-0001"
      },
      {
        "itemCode": "FT-1530-IMP",
        "itemName": "Impeller",
        "required": 21,
        "available": 0,
        "standardRack": "RCK-A-02",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0002",
        "grnNumber": "GRN-2026-0002"
      },
      {
        "itemCode": "FT-1530-SHA",
        "itemName": "Pump Shaft",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0003",
        "grnNumber": "GRN-2026-0003"
      },
      {
        "itemCode": "FT-1530-MOT",
        "itemName": "Motor Assembly",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0004",
        "grnNumber": "GRN-2026-0004"
      }
    ]
  },
  {
    "id": "PR-2026-0038",
    "moNumber": "PR-2026-0038",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0038",
    "bomNumber": "BOM0038",
    "targetQuantity": 5,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 2,
    "directCount": 0,
    "jwPendingCount": 2,
    "totalComponents": 4,
    "readyForProductionCount": 2,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1575-CAS",
        "itemName": "Pump Casing",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-A-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0005",
        "grnNumber": "GRN-2026-0005"
      },
      {
        "itemCode": "FT-1575-IMP",
        "itemName": "Impeller",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0006",
        "grnNumber": "GRN-2026-0006"
      },
      {
        "itemCode": "FT-1575-SHA",
        "itemName": "Pump Shaft",
        "required": 6,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0007",
        "grnNumber": "GRN-2026-0007"
      },
      {
        "itemCode": "FT-1575-MOT",
        "itemName": "Motor Assembly",
        "required": 6,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0008",
        "grnNumber": "GRN-2026-0008"
      }
    ]
  },
  {
    "id": "PR-2026-0039",
    "moNumber": "PR-2026-0039",
    "productModel": "Transformer Oil Pump Assembly",
    "productCode": "FT-PR-2026-0039",
    "bomNumber": "BOM0039",
    "targetQuantity": 20,
    "completedQuantity": 0,
    "status": "RELEASED",
    "readinessStatus": "AMBER",
    "jwDoneCount": 3,
    "directCount": 0,
    "jwPendingCount": 1,
    "totalComponents": 4,
    "readyForProductionCount": 3,
    "startDate": "2026-01-05",
    "plannedCompletionDate": "2026-01-19",
    "releasedBy": "Production Manager",
    "releasedAt": "2026-01-05T09:00:00Z",
    "createdBy": "EMP002",
    "createdAt": "2026-01-05T11:00:00Z",
    "componentReadiness": [
      {
        "itemCode": "FT-1515-CAS",
        "itemName": "Pump Casing",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0009",
        "grnNumber": "GRN-2026-0009"
      },
      {
        "itemCode": "FT-1515-IMP",
        "itemName": "Impeller",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-A-02",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0010",
        "grnNumber": "GRN-2026-0010"
      },
      {
        "itemCode": "FT-1515-SHA",
        "itemName": "Pump Shaft",
        "required": 21,
        "available": 0,
        "standardRack": "RCK-B-01",
        "status": "AMBER",
        "materialSource": "JW_PENDING_QC",
        "materialSourceLabel": "Job Work Inwarded (Pending IQC)",
        "isJobWorkDone": false,
        "isDirectMaterial": false,
        "isJobWorkPending": true,
        "readyForProduction": false,
        "dcNumber": "DC-0011",
        "grnNumber": "GRN-2026-0011"
      },
      {
        "itemCode": "FT-1515-MOT",
        "itemName": "Motor Assembly",
        "required": 21,
        "available": 50,
        "standardRack": "RCK-B-01",
        "status": "GREEN",
        "materialSource": "JW_COMPLETED",
        "materialSourceLabel": "Job Work Done (OKST Returned)",
        "isJobWorkDone": true,
        "isDirectMaterial": false,
        "isJobWorkPending": false,
        "readyForProduction": true,
        "dcNumber": "DC-0012",
        "grnNumber": "GRN-2026-0012"
      }
    ]
  }
];

export const INITIAL_MATERIAL_REQUISITIONS = [
  {
    "id": "MRS-0001-L01",
    "mrsNumber": "MRS-0001-L01",
    "moNumber": "PR-2026-0001",
    "itemCode": "FT-1530-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0001",
    "jwGrnNumber": "GRN-2026-0001",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T00:00:00"
  },
  {
    "id": "MRS-0001-L02",
    "mrsNumber": "MRS-0001-L02",
    "moNumber": "PR-2026-0001",
    "itemCode": "FT-1530-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0002",
    "jwGrnNumber": "GRN-2026-0002",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP003",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-12T00:00:00"
  },
  {
    "id": "MRS-0001-L03",
    "mrsNumber": "MRS-0001-L03",
    "moNumber": "PR-2026-0001",
    "itemCode": "FT-1530-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0003",
    "jwGrnNumber": "GRN-2026-0003",
    "status": "ISSUED",
    "requestedBy": "EMP004",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-19T00:00:00"
  },
  {
    "id": "MRS-0001-L04",
    "mrsNumber": "MRS-0001-L04",
    "moNumber": "PR-2026-0001",
    "itemCode": "FT-1530-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0004",
    "jwGrnNumber": "GRN-2026-0004",
    "status": "ISSUED",
    "requestedBy": "EMP005",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-26T00:00:00"
  },
  {
    "id": "MRS-0002-L01",
    "mrsNumber": "MRS-0002-L01",
    "moNumber": "PR-2026-0002",
    "itemCode": "FT-1575-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0005",
    "jwGrnNumber": "GRN-2026-0005",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP006",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-02T00:00:00"
  },
  {
    "id": "MRS-0002-L02",
    "mrsNumber": "MRS-0002-L02",
    "moNumber": "PR-2026-0002",
    "itemCode": "FT-1575-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0006",
    "jwGrnNumber": "GRN-2026-0006",
    "status": "ISSUED",
    "requestedBy": "EMP007",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-09T00:00:00"
  },
  {
    "id": "MRS-0002-L03",
    "mrsNumber": "MRS-0002-L03",
    "moNumber": "PR-2026-0002",
    "itemCode": "FT-1575-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0007",
    "jwGrnNumber": "GRN-2026-0007",
    "status": "ISSUED",
    "requestedBy": "EMP008",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-16T00:00:00"
  },
  {
    "id": "MRS-0002-L04",
    "mrsNumber": "MRS-0002-L04",
    "moNumber": "PR-2026-0002",
    "itemCode": "FT-1575-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0008",
    "jwGrnNumber": "GRN-2026-0008",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP001",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-02-23T00:00:00"
  },
  {
    "id": "MRS-0003-L01",
    "mrsNumber": "MRS-0003-L01",
    "moNumber": "PR-2026-0003",
    "itemCode": "FT-1515-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0009",
    "jwGrnNumber": "GRN-2026-0009",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-02T00:00:00"
  },
  {
    "id": "MRS-0003-L02",
    "mrsNumber": "MRS-0003-L02",
    "moNumber": "PR-2026-0003",
    "itemCode": "FT-1515-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0010",
    "jwGrnNumber": "GRN-2026-0010",
    "status": "ISSUED",
    "requestedBy": "EMP003",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-09T00:00:00"
  },
  {
    "id": "MRS-0003-L03",
    "mrsNumber": "MRS-0003-L03",
    "moNumber": "PR-2026-0003",
    "itemCode": "FT-1515-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 16,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0011",
    "jwGrnNumber": "GRN-2026-0011",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP004",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-16T00:00:00"
  },
  {
    "id": "MRS-0003-L04",
    "mrsNumber": "MRS-0003-L04",
    "moNumber": "PR-2026-0003",
    "itemCode": "FT-1515-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0012",
    "jwGrnNumber": "GRN-2026-0012",
    "status": "ISSUED",
    "requestedBy": "EMP005",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-23T00:00:00"
  },
  {
    "id": "MRS-0004-L01",
    "mrsNumber": "MRS-0004-L01",
    "moNumber": "PR-2026-0004",
    "itemCode": "FT-1143L-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0013",
    "jwGrnNumber": "GRN-2026-0013",
    "status": "ISSUED",
    "requestedBy": "EMP006",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-03-30T00:00:00"
  },
  {
    "id": "MRS-0004-L02",
    "mrsNumber": "MRS-0004-L02",
    "moNumber": "PR-2026-0004",
    "itemCode": "FT-1143L-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0014",
    "jwGrnNumber": "GRN-2026-0014",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP007",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-06T00:00:00"
  },
  {
    "id": "MRS-0004-L03",
    "mrsNumber": "MRS-0004-L03",
    "moNumber": "PR-2026-0004",
    "itemCode": "FT-1143L-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0015",
    "jwGrnNumber": "GRN-2026-0015",
    "status": "ISSUED",
    "requestedBy": "EMP008",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-13T00:00:00"
  },
  {
    "id": "MRS-0004-L04",
    "mrsNumber": "MRS-0004-L04",
    "moNumber": "PR-2026-0004",
    "itemCode": "FT-1143L-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0016",
    "jwGrnNumber": "GRN-2026-0016",
    "status": "ISSUED",
    "requestedBy": "EMP001",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-20T00:00:00"
  },
  {
    "id": "MRS-0005-L01",
    "mrsNumber": "MRS-0005-L01",
    "moNumber": "PR-2026-0005",
    "itemCode": "FT-1115T-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0017",
    "jwGrnNumber": "GRN-2026-0017",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-04-27T00:00:00"
  },
  {
    "id": "MRS-0005-L02",
    "mrsNumber": "MRS-0005-L02",
    "moNumber": "PR-2026-0005",
    "itemCode": "FT-1115T-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0018",
    "jwGrnNumber": "GRN-2026-0018",
    "status": "ISSUED",
    "requestedBy": "EMP003",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-04T00:00:00"
  },
  {
    "id": "MRS-0005-L03",
    "mrsNumber": "MRS-0005-L03",
    "moNumber": "PR-2026-0005",
    "itemCode": "FT-1115T-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0019",
    "jwGrnNumber": "GRN-2026-0019",
    "status": "ISSUED",
    "requestedBy": "EMP004",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-11T00:00:00"
  },
  {
    "id": "MRS-0005-L04",
    "mrsNumber": "MRS-0005-L04",
    "moNumber": "PR-2026-0005",
    "itemCode": "FT-1115T-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0020",
    "jwGrnNumber": "GRN-2026-0020",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP005",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-18T00:00:00"
  },
  {
    "id": "MRS-0006-L01",
    "mrsNumber": "MRS-0006-L01",
    "moNumber": "PR-2026-0006",
    "itemCode": "FT-CA105-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0021",
    "jwGrnNumber": "GRN-2026-0021",
    "status": "ISSUED",
    "requestedBy": "EMP006",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-05-25T00:00:00"
  },
  {
    "id": "MRS-0006-L02",
    "mrsNumber": "MRS-0006-L02",
    "moNumber": "PR-2026-0006",
    "itemCode": "FT-CA105-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0022",
    "jwGrnNumber": "GRN-2026-0022",
    "status": "ISSUED",
    "requestedBy": "EMP007",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-01T00:00:00"
  },
  {
    "id": "MRS-0006-L03",
    "mrsNumber": "MRS-0006-L03",
    "moNumber": "PR-2026-0006",
    "itemCode": "FT-CA105-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0023",
    "jwGrnNumber": "GRN-2026-0023",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP008",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-08T00:00:00"
  },
  {
    "id": "MRS-0006-L04",
    "mrsNumber": "MRS-0006-L04",
    "moNumber": "PR-2026-0006",
    "itemCode": "FT-CA105-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0024",
    "jwGrnNumber": "GRN-2026-0024",
    "status": "ISSUED",
    "requestedBy": "EMP001",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-15T00:00:00"
  },
  {
    "id": "MRS-0007-L01",
    "mrsNumber": "MRS-0007-L01",
    "moNumber": "PR-2026-0007",
    "itemCode": "FT-CA102-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0025",
    "jwGrnNumber": "GRN-2026-0025",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-22T00:00:00"
  },
  {
    "id": "MRS-0007-L02",
    "mrsNumber": "MRS-0007-L02",
    "moNumber": "PR-2026-0007",
    "itemCode": "FT-CA102-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0026",
    "jwGrnNumber": "GRN-2026-0026",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP003",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-06-29T00:00:00"
  },
  {
    "id": "MRS-0007-L03",
    "mrsNumber": "MRS-0007-L03",
    "moNumber": "PR-2026-0007",
    "itemCode": "FT-CA102-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0027",
    "jwGrnNumber": "GRN-2026-0027",
    "status": "ISSUED",
    "requestedBy": "EMP004",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-06T00:00:00"
  },
  {
    "id": "MRS-0007-L04",
    "mrsNumber": "MRS-0007-L04",
    "moNumber": "PR-2026-0007",
    "itemCode": "FT-CA102-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0028",
    "jwGrnNumber": "GRN-2026-0028",
    "status": "ISSUED",
    "requestedBy": "EMP005",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-13T00:00:00"
  },
  {
    "id": "MRS-0008-L01",
    "mrsNumber": "MRS-0008-L01",
    "moNumber": "PR-2026-0008",
    "itemCode": "FT-WRA-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0029",
    "jwGrnNumber": "GRN-2026-0029",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP006",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-20T00:00:00"
  },
  {
    "id": "MRS-0008-L02",
    "mrsNumber": "MRS-0008-L02",
    "moNumber": "PR-2026-0008",
    "itemCode": "FT-WRA-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0030",
    "jwGrnNumber": "GRN-2026-0030",
    "status": "ISSUED",
    "requestedBy": "EMP007",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-07-27T00:00:00"
  },
  {
    "id": "MRS-0008-L03",
    "mrsNumber": "MRS-0008-L03",
    "moNumber": "PR-2026-0008",
    "itemCode": "FT-WRA-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0031",
    "jwGrnNumber": "GRN-2026-0031",
    "status": "ISSUED",
    "requestedBy": "EMP008",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-03T00:00:00"
  },
  {
    "id": "MRS-0008-L04",
    "mrsNumber": "MRS-0008-L04",
    "moNumber": "PR-2026-0008",
    "itemCode": "FT-WRA-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0032",
    "jwGrnNumber": "GRN-2026-0032",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP001",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-10T00:00:00"
  },
  {
    "id": "MRS-0009-L01",
    "mrsNumber": "MRS-0009-L01",
    "moNumber": "PR-2026-0009",
    "itemCode": "FT-FSCMPM-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0033",
    "jwGrnNumber": "GRN-2026-0033",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-17T00:00:00"
  },
  {
    "id": "MRS-0009-L02",
    "mrsNumber": "MRS-0009-L02",
    "moNumber": "PR-2026-0009",
    "itemCode": "FT-FSCMPM-ROT",
    "itemName": "Rotor Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0034",
    "jwGrnNumber": "GRN-2026-0034",
    "status": "ISSUED",
    "requestedBy": "EMP003",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-24T00:00:00"
  },
  {
    "id": "MRS-0009-L03",
    "mrsNumber": "MRS-0009-L03",
    "moNumber": "PR-2026-0009",
    "itemCode": "FT-FSCMPM-SLV",
    "itemName": "Sleeve Bearing",
    "requestedQuantity": 21,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0035",
    "jwGrnNumber": "GRN-2026-0035",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP004",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-08-31T00:00:00"
  },
  {
    "id": "MRS-0009-L04",
    "mrsNumber": "MRS-0009-L04",
    "moNumber": "PR-2026-0009",
    "itemCode": "FT-FSCMPM-STA",
    "itemName": "Stator Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0036",
    "jwGrnNumber": "GRN-2026-0036",
    "status": "ISSUED",
    "requestedBy": "EMP005",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-07T00:00:00"
  },
  {
    "id": "MRS-0010-L01",
    "mrsNumber": "MRS-0010-L01",
    "moNumber": "PR-2026-0010",
    "itemCode": "FT-FSCMPS-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0037",
    "jwGrnNumber": "GRN-2026-0037",
    "status": "ISSUED",
    "requestedBy": "EMP006",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-14T00:00:00"
  },
  {
    "id": "MRS-0010-L02",
    "mrsNumber": "MRS-0010-L02",
    "moNumber": "PR-2026-0010",
    "itemCode": "FT-FSCMPS-ROT",
    "itemName": "Rotor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP007",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-21T00:00:00"
  },
  {
    "id": "MRS-0010-L03",
    "mrsNumber": "MRS-0010-L03",
    "moNumber": "PR-2026-0010",
    "itemCode": "FT-FSCMPS-SLV",
    "itemName": "Sleeve Bearing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP008",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-09-28T00:00:00"
  },
  {
    "id": "MRS-0010-L04",
    "mrsNumber": "MRS-0010-L04",
    "moNumber": "PR-2026-0010",
    "itemCode": "FT-FSCMPS-STA",
    "itemName": "Stator Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0011-L01",
    "mrsNumber": "MRS-0011-L01",
    "moNumber": "PR-2026-0011",
    "itemCode": "FT-FIPP-CAS",
    "itemName": "Process Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0011-L02",
    "mrsNumber": "MRS-0011-L02",
    "moNumber": "PR-2026-0011",
    "itemCode": "FT-FIPP-IMP",
    "itemName": "Process Pump Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0011-L03",
    "mrsNumber": "MRS-0011-L03",
    "moNumber": "PR-2026-0011",
    "itemCode": "FT-FIPP-SHA",
    "itemName": "Process Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0011-L04",
    "mrsNumber": "MRS-0011-L04",
    "moNumber": "PR-2026-0011",
    "itemCode": "FT-FIPP-SEAL",
    "itemName": "Mechanical Seal Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0012-L01",
    "mrsNumber": "MRS-0012-L01",
    "moNumber": "PR-2026-0012",
    "itemCode": "FT-FAPP-CAS",
    "itemName": "Process Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0012-L02",
    "mrsNumber": "MRS-0012-L02",
    "moNumber": "PR-2026-0012",
    "itemCode": "FT-FAPP-IMP",
    "itemName": "Process Pump Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0012-L03",
    "mrsNumber": "MRS-0012-L03",
    "moNumber": "PR-2026-0012",
    "itemCode": "FT-FAPP-SHA",
    "itemName": "Process Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0012-L04",
    "mrsNumber": "MRS-0012-L04",
    "moNumber": "PR-2026-0012",
    "itemCode": "FT-FAPP-SEAL",
    "itemName": "Mechanical Seal Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0013-L01",
    "mrsNumber": "MRS-0013-L01",
    "moNumber": "PR-2026-0013",
    "itemCode": "FT-1530-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0001",
    "jwGrnNumber": "GRN-2026-0001",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0013-L02",
    "mrsNumber": "MRS-0013-L02",
    "moNumber": "PR-2026-0013",
    "itemCode": "FT-1530-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0002",
    "jwGrnNumber": "GRN-2026-0002",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0013-L03",
    "mrsNumber": "MRS-0013-L03",
    "moNumber": "PR-2026-0013",
    "itemCode": "FT-1530-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0003",
    "jwGrnNumber": "GRN-2026-0003",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0013-L04",
    "mrsNumber": "MRS-0013-L04",
    "moNumber": "PR-2026-0013",
    "itemCode": "FT-1530-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0004",
    "jwGrnNumber": "GRN-2026-0004",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0014-L01",
    "mrsNumber": "MRS-0014-L01",
    "moNumber": "PR-2026-0014",
    "itemCode": "FT-1575-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0005",
    "jwGrnNumber": "GRN-2026-0005",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0014-L02",
    "mrsNumber": "MRS-0014-L02",
    "moNumber": "PR-2026-0014",
    "itemCode": "FT-1575-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0006",
    "jwGrnNumber": "GRN-2026-0006",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0014-L03",
    "mrsNumber": "MRS-0014-L03",
    "moNumber": "PR-2026-0014",
    "itemCode": "FT-1575-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0007",
    "jwGrnNumber": "GRN-2026-0007",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0014-L04",
    "mrsNumber": "MRS-0014-L04",
    "moNumber": "PR-2026-0014",
    "itemCode": "FT-1575-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0008",
    "jwGrnNumber": "GRN-2026-0008",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0015-L01",
    "mrsNumber": "MRS-0015-L01",
    "moNumber": "PR-2026-0015",
    "itemCode": "FT-1515-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0009",
    "jwGrnNumber": "GRN-2026-0009",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0015-L02",
    "mrsNumber": "MRS-0015-L02",
    "moNumber": "PR-2026-0015",
    "itemCode": "FT-1515-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0010",
    "jwGrnNumber": "GRN-2026-0010",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0015-L03",
    "mrsNumber": "MRS-0015-L03",
    "moNumber": "PR-2026-0015",
    "itemCode": "FT-1515-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0011",
    "jwGrnNumber": "GRN-2026-0011",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0015-L04",
    "mrsNumber": "MRS-0015-L04",
    "moNumber": "PR-2026-0015",
    "itemCode": "FT-1515-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0012",
    "jwGrnNumber": "GRN-2026-0012",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0016-L01",
    "mrsNumber": "MRS-0016-L01",
    "moNumber": "PR-2026-0016",
    "itemCode": "FT-1143L-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0013",
    "jwGrnNumber": "GRN-2026-0013",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0016-L02",
    "mrsNumber": "MRS-0016-L02",
    "moNumber": "PR-2026-0016",
    "itemCode": "FT-1143L-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0014",
    "jwGrnNumber": "GRN-2026-0014",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0016-L03",
    "mrsNumber": "MRS-0016-L03",
    "moNumber": "PR-2026-0016",
    "itemCode": "FT-1143L-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0015",
    "jwGrnNumber": "GRN-2026-0015",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0016-L04",
    "mrsNumber": "MRS-0016-L04",
    "moNumber": "PR-2026-0016",
    "itemCode": "FT-1143L-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0016",
    "jwGrnNumber": "GRN-2026-0016",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0017-L01",
    "mrsNumber": "MRS-0017-L01",
    "moNumber": "PR-2026-0017",
    "itemCode": "FT-1115T-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 21,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0017",
    "jwGrnNumber": "GRN-2026-0017",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0017-L02",
    "mrsNumber": "MRS-0017-L02",
    "moNumber": "PR-2026-0017",
    "itemCode": "FT-1115T-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0018",
    "jwGrnNumber": "GRN-2026-0018",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0017-L03",
    "mrsNumber": "MRS-0017-L03",
    "moNumber": "PR-2026-0017",
    "itemCode": "FT-1115T-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0019",
    "jwGrnNumber": "GRN-2026-0019",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0017-L04",
    "mrsNumber": "MRS-0017-L04",
    "moNumber": "PR-2026-0017",
    "itemCode": "FT-1115T-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0020",
    "jwGrnNumber": "GRN-2026-0020",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0018-L01",
    "mrsNumber": "MRS-0018-L01",
    "moNumber": "PR-2026-0018",
    "itemCode": "FT-CA105-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0021",
    "jwGrnNumber": "GRN-2026-0021",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0018-L02",
    "mrsNumber": "MRS-0018-L02",
    "moNumber": "PR-2026-0018",
    "itemCode": "FT-CA105-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0022",
    "jwGrnNumber": "GRN-2026-0022",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0018-L03",
    "mrsNumber": "MRS-0018-L03",
    "moNumber": "PR-2026-0018",
    "itemCode": "FT-CA105-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0023",
    "jwGrnNumber": "GRN-2026-0023",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0018-L04",
    "mrsNumber": "MRS-0018-L04",
    "moNumber": "PR-2026-0018",
    "itemCode": "FT-CA105-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0024",
    "jwGrnNumber": "GRN-2026-0024",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0019-L01",
    "mrsNumber": "MRS-0019-L01",
    "moNumber": "PR-2026-0019",
    "itemCode": "FT-CA102-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0025",
    "jwGrnNumber": "GRN-2026-0025",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0019-L02",
    "mrsNumber": "MRS-0019-L02",
    "moNumber": "PR-2026-0019",
    "itemCode": "FT-CA102-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 21,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0026",
    "jwGrnNumber": "GRN-2026-0026",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0019-L03",
    "mrsNumber": "MRS-0019-L03",
    "moNumber": "PR-2026-0019",
    "itemCode": "FT-CA102-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0027",
    "jwGrnNumber": "GRN-2026-0027",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0019-L04",
    "mrsNumber": "MRS-0019-L04",
    "moNumber": "PR-2026-0019",
    "itemCode": "FT-CA102-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0028",
    "jwGrnNumber": "GRN-2026-0028",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0020-L01",
    "mrsNumber": "MRS-0020-L01",
    "moNumber": "PR-2026-0020",
    "itemCode": "FT-WRA-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0029",
    "jwGrnNumber": "GRN-2026-0029",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0020-L02",
    "mrsNumber": "MRS-0020-L02",
    "moNumber": "PR-2026-0020",
    "itemCode": "FT-WRA-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0030",
    "jwGrnNumber": "GRN-2026-0030",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0020-L03",
    "mrsNumber": "MRS-0020-L03",
    "moNumber": "PR-2026-0020",
    "itemCode": "FT-WRA-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0031",
    "jwGrnNumber": "GRN-2026-0031",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0020-L04",
    "mrsNumber": "MRS-0020-L04",
    "moNumber": "PR-2026-0020",
    "itemCode": "FT-WRA-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0032",
    "jwGrnNumber": "GRN-2026-0032",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0021-L01",
    "mrsNumber": "MRS-0021-L01",
    "moNumber": "PR-2026-0021",
    "itemCode": "FT-FSCMPM-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0033",
    "jwGrnNumber": "GRN-2026-0033",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0021-L02",
    "mrsNumber": "MRS-0021-L02",
    "moNumber": "PR-2026-0021",
    "itemCode": "FT-FSCMPM-ROT",
    "itemName": "Rotor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0034",
    "jwGrnNumber": "GRN-2026-0034",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0021-L03",
    "mrsNumber": "MRS-0021-L03",
    "moNumber": "PR-2026-0021",
    "itemCode": "FT-FSCMPM-SLV",
    "itemName": "Sleeve Bearing",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0035",
    "jwGrnNumber": "GRN-2026-0035",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0021-L04",
    "mrsNumber": "MRS-0021-L04",
    "moNumber": "PR-2026-0021",
    "itemCode": "FT-FSCMPM-STA",
    "itemName": "Stator Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0036",
    "jwGrnNumber": "GRN-2026-0036",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0022-L01",
    "mrsNumber": "MRS-0022-L01",
    "moNumber": "PR-2026-0022",
    "itemCode": "FT-FSCMPS-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0037",
    "jwGrnNumber": "GRN-2026-0037",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0022-L02",
    "mrsNumber": "MRS-0022-L02",
    "moNumber": "PR-2026-0022",
    "itemCode": "FT-FSCMPS-ROT",
    "itemName": "Rotor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0022-L03",
    "mrsNumber": "MRS-0022-L03",
    "moNumber": "PR-2026-0022",
    "itemCode": "FT-FSCMPS-SLV",
    "itemName": "Sleeve Bearing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0022-L04",
    "mrsNumber": "MRS-0022-L04",
    "moNumber": "PR-2026-0022",
    "itemCode": "FT-FSCMPS-STA",
    "itemName": "Stator Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0023-L01",
    "mrsNumber": "MRS-0023-L01",
    "moNumber": "PR-2026-0023",
    "itemCode": "FT-FIPP-CAS",
    "itemName": "Process Pump Casing",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0023-L02",
    "mrsNumber": "MRS-0023-L02",
    "moNumber": "PR-2026-0023",
    "itemCode": "FT-FIPP-IMP",
    "itemName": "Process Pump Impeller",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-02",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0023-L03",
    "mrsNumber": "MRS-0023-L03",
    "moNumber": "PR-2026-0023",
    "itemCode": "FT-FIPP-SHA",
    "itemName": "Process Pump Shaft",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0023-L04",
    "mrsNumber": "MRS-0023-L04",
    "moNumber": "PR-2026-0023",
    "itemCode": "FT-FIPP-SEAL",
    "itemName": "Mechanical Seal Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0024-L01",
    "mrsNumber": "MRS-0024-L01",
    "moNumber": "PR-2026-0024",
    "itemCode": "FT-FAPP-CAS",
    "itemName": "Process Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0024-L02",
    "mrsNumber": "MRS-0024-L02",
    "moNumber": "PR-2026-0024",
    "itemCode": "FT-FAPP-IMP",
    "itemName": "Process Pump Impeller",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-02",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0024-L03",
    "mrsNumber": "MRS-0024-L03",
    "moNumber": "PR-2026-0024",
    "itemCode": "FT-FAPP-SHA",
    "itemName": "Process Pump Shaft",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0024-L04",
    "mrsNumber": "MRS-0024-L04",
    "moNumber": "PR-2026-0024",
    "itemCode": "FT-FAPP-SEAL",
    "itemName": "Mechanical Seal Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0025-L01",
    "mrsNumber": "MRS-0025-L01",
    "moNumber": "PR-2026-0025",
    "itemCode": "FT-1530-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0001",
    "jwGrnNumber": "GRN-2026-0001",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0025-L02",
    "mrsNumber": "MRS-0025-L02",
    "moNumber": "PR-2026-0025",
    "itemCode": "FT-1530-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 16,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0002",
    "jwGrnNumber": "GRN-2026-0002",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0025-L03",
    "mrsNumber": "MRS-0025-L03",
    "moNumber": "PR-2026-0025",
    "itemCode": "FT-1530-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0003",
    "jwGrnNumber": "GRN-2026-0003",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0025-L04",
    "mrsNumber": "MRS-0025-L04",
    "moNumber": "PR-2026-0025",
    "itemCode": "FT-1530-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0004",
    "jwGrnNumber": "GRN-2026-0004",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0026-L01",
    "mrsNumber": "MRS-0026-L01",
    "moNumber": "PR-2026-0026",
    "itemCode": "FT-1575-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0005",
    "jwGrnNumber": "GRN-2026-0005",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0026-L02",
    "mrsNumber": "MRS-0026-L02",
    "moNumber": "PR-2026-0026",
    "itemCode": "FT-1575-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0006",
    "jwGrnNumber": "GRN-2026-0006",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0026-L03",
    "mrsNumber": "MRS-0026-L03",
    "moNumber": "PR-2026-0026",
    "itemCode": "FT-1575-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0007",
    "jwGrnNumber": "GRN-2026-0007",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0026-L04",
    "mrsNumber": "MRS-0026-L04",
    "moNumber": "PR-2026-0026",
    "itemCode": "FT-1575-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0008",
    "jwGrnNumber": "GRN-2026-0008",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0027-L01",
    "mrsNumber": "MRS-0027-L01",
    "moNumber": "PR-2026-0027",
    "itemCode": "FT-1515-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0009",
    "jwGrnNumber": "GRN-2026-0009",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0027-L02",
    "mrsNumber": "MRS-0027-L02",
    "moNumber": "PR-2026-0027",
    "itemCode": "FT-1515-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0010",
    "jwGrnNumber": "GRN-2026-0010",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0027-L03",
    "mrsNumber": "MRS-0027-L03",
    "moNumber": "PR-2026-0027",
    "itemCode": "FT-1515-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 11,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0011",
    "jwGrnNumber": "GRN-2026-0011",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0027-L04",
    "mrsNumber": "MRS-0027-L04",
    "moNumber": "PR-2026-0027",
    "itemCode": "FT-1515-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 11,
    "issuedQuantity": 11,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0012",
    "jwGrnNumber": "GRN-2026-0012",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0028-L01",
    "mrsNumber": "MRS-0028-L01",
    "moNumber": "PR-2026-0028",
    "itemCode": "FT-1143L-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0013",
    "jwGrnNumber": "GRN-2026-0013",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0028-L02",
    "mrsNumber": "MRS-0028-L02",
    "moNumber": "PR-2026-0028",
    "itemCode": "FT-1143L-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 16,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0014",
    "jwGrnNumber": "GRN-2026-0014",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0028-L03",
    "mrsNumber": "MRS-0028-L03",
    "moNumber": "PR-2026-0028",
    "itemCode": "FT-1143L-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0015",
    "jwGrnNumber": "GRN-2026-0015",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0028-L04",
    "mrsNumber": "MRS-0028-L04",
    "moNumber": "PR-2026-0028",
    "itemCode": "FT-1143L-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0016",
    "jwGrnNumber": "GRN-2026-0016",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0029-L01",
    "mrsNumber": "MRS-0029-L01",
    "moNumber": "PR-2026-0029",
    "itemCode": "FT-1115T-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0017",
    "jwGrnNumber": "GRN-2026-0017",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0029-L02",
    "mrsNumber": "MRS-0029-L02",
    "moNumber": "PR-2026-0029",
    "itemCode": "FT-1115T-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0018",
    "jwGrnNumber": "GRN-2026-0018",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0029-L03",
    "mrsNumber": "MRS-0029-L03",
    "moNumber": "PR-2026-0029",
    "itemCode": "FT-1115T-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0019",
    "jwGrnNumber": "GRN-2026-0019",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0029-L04",
    "mrsNumber": "MRS-0029-L04",
    "moNumber": "PR-2026-0029",
    "itemCode": "FT-1115T-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0020",
    "jwGrnNumber": "GRN-2026-0020",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0030-L01",
    "mrsNumber": "MRS-0030-L01",
    "moNumber": "PR-2026-0030",
    "itemCode": "FT-CA105-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0021",
    "jwGrnNumber": "GRN-2026-0021",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0030-L02",
    "mrsNumber": "MRS-0030-L02",
    "moNumber": "PR-2026-0030",
    "itemCode": "FT-CA105-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0022",
    "jwGrnNumber": "GRN-2026-0022",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0030-L03",
    "mrsNumber": "MRS-0030-L03",
    "moNumber": "PR-2026-0030",
    "itemCode": "FT-CA105-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0023",
    "jwGrnNumber": "GRN-2026-0023",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0030-L04",
    "mrsNumber": "MRS-0030-L04",
    "moNumber": "PR-2026-0030",
    "itemCode": "FT-CA105-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0024",
    "jwGrnNumber": "GRN-2026-0024",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0031-L01",
    "mrsNumber": "MRS-0031-L01",
    "moNumber": "PR-2026-0031",
    "itemCode": "FT-CA102-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0025",
    "jwGrnNumber": "GRN-2026-0025",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0031-L02",
    "mrsNumber": "MRS-0031-L02",
    "moNumber": "PR-2026-0031",
    "itemCode": "FT-CA102-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 21,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0026",
    "jwGrnNumber": "GRN-2026-0026",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0031-L03",
    "mrsNumber": "MRS-0031-L03",
    "moNumber": "PR-2026-0031",
    "itemCode": "FT-CA102-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0027",
    "jwGrnNumber": "GRN-2026-0027",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0031-L04",
    "mrsNumber": "MRS-0031-L04",
    "moNumber": "PR-2026-0031",
    "itemCode": "FT-CA102-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0028",
    "jwGrnNumber": "GRN-2026-0028",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0032-L01",
    "mrsNumber": "MRS-0032-L01",
    "moNumber": "PR-2026-0032",
    "itemCode": "FT-WRA-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0029",
    "jwGrnNumber": "GRN-2026-0029",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0032-L02",
    "mrsNumber": "MRS-0032-L02",
    "moNumber": "PR-2026-0032",
    "itemCode": "FT-WRA-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0030",
    "jwGrnNumber": "GRN-2026-0030",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0032-L03",
    "mrsNumber": "MRS-0032-L03",
    "moNumber": "PR-2026-0032",
    "itemCode": "FT-WRA-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0031",
    "jwGrnNumber": "GRN-2026-0031",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0032-L04",
    "mrsNumber": "MRS-0032-L04",
    "moNumber": "PR-2026-0032",
    "itemCode": "FT-WRA-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0032",
    "jwGrnNumber": "GRN-2026-0032",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0033-L01",
    "mrsNumber": "MRS-0033-L01",
    "moNumber": "PR-2026-0033",
    "itemCode": "FT-FSCMPM-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0033",
    "jwGrnNumber": "GRN-2026-0033",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0033-L02",
    "mrsNumber": "MRS-0033-L02",
    "moNumber": "PR-2026-0033",
    "itemCode": "FT-FSCMPM-ROT",
    "itemName": "Rotor Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0034",
    "jwGrnNumber": "GRN-2026-0034",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0033-L03",
    "mrsNumber": "MRS-0033-L03",
    "moNumber": "PR-2026-0033",
    "itemCode": "FT-FSCMPM-SLV",
    "itemName": "Sleeve Bearing",
    "requestedQuantity": 16,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0035",
    "jwGrnNumber": "GRN-2026-0035",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0033-L04",
    "mrsNumber": "MRS-0033-L04",
    "moNumber": "PR-2026-0033",
    "itemCode": "FT-FSCMPM-STA",
    "itemName": "Stator Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0036",
    "jwGrnNumber": "GRN-2026-0036",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0034-L01",
    "mrsNumber": "MRS-0034-L01",
    "moNumber": "PR-2026-0034",
    "itemCode": "FT-FSCMPS-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0037",
    "jwGrnNumber": "GRN-2026-0037",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0034-L02",
    "mrsNumber": "MRS-0034-L02",
    "moNumber": "PR-2026-0034",
    "itemCode": "FT-FSCMPS-ROT",
    "itemName": "Rotor Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0034-L03",
    "mrsNumber": "MRS-0034-L03",
    "moNumber": "PR-2026-0034",
    "itemCode": "FT-FSCMPS-SLV",
    "itemName": "Sleeve Bearing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0034-L04",
    "mrsNumber": "MRS-0034-L04",
    "moNumber": "PR-2026-0034",
    "itemCode": "FT-FSCMPS-STA",
    "itemName": "Stator Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0035-L01",
    "mrsNumber": "MRS-0035-L01",
    "moNumber": "PR-2026-0035",
    "itemCode": "FT-FIPP-CAS",
    "itemName": "Process Pump Casing",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0035-L02",
    "mrsNumber": "MRS-0035-L02",
    "moNumber": "PR-2026-0035",
    "itemCode": "FT-FIPP-IMP",
    "itemName": "Process Pump Impeller",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-A-02",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0035-L03",
    "mrsNumber": "MRS-0035-L03",
    "moNumber": "PR-2026-0035",
    "itemCode": "FT-FIPP-SHA",
    "itemName": "Process Pump Shaft",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0035-L04",
    "mrsNumber": "MRS-0035-L04",
    "moNumber": "PR-2026-0035",
    "itemCode": "FT-FIPP-SEAL",
    "itemName": "Mechanical Seal Assembly",
    "requestedQuantity": 16,
    "issuedQuantity": 16,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0036-L01",
    "mrsNumber": "MRS-0036-L01",
    "moNumber": "PR-2026-0036",
    "itemCode": "FT-FAPP-CAS",
    "itemName": "Process Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0036-L02",
    "mrsNumber": "MRS-0036-L02",
    "moNumber": "PR-2026-0036",
    "itemCode": "FT-FAPP-IMP",
    "itemName": "Process Pump Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0036-L03",
    "mrsNumber": "MRS-0036-L03",
    "moNumber": "PR-2026-0036",
    "itemCode": "FT-FAPP-SHA",
    "itemName": "Process Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0036-L04",
    "mrsNumber": "MRS-0036-L04",
    "moNumber": "PR-2026-0036",
    "itemCode": "FT-FAPP-SEAL",
    "itemName": "Mechanical Seal Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "DIRECT_STORES",
    "materialSourceLabel": "Direct In-House Stock",
    "isJobWorkDone": false,
    "isDirectMaterial": true,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": null,
    "jwGrnNumber": null,
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0037-L01",
    "mrsNumber": "MRS-0037-L01",
    "moNumber": "PR-2026-0037",
    "itemCode": "FT-1530-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0001",
    "jwGrnNumber": "GRN-2026-0001",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0037-L02",
    "mrsNumber": "MRS-0037-L02",
    "moNumber": "PR-2026-0037",
    "itemCode": "FT-1530-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 21,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0002",
    "jwGrnNumber": "GRN-2026-0002",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0037-L03",
    "mrsNumber": "MRS-0037-L03",
    "moNumber": "PR-2026-0037",
    "itemCode": "FT-1530-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0003",
    "jwGrnNumber": "GRN-2026-0003",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0037-L04",
    "mrsNumber": "MRS-0037-L04",
    "moNumber": "PR-2026-0037",
    "itemCode": "FT-1530-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0004",
    "jwGrnNumber": "GRN-2026-0004",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0038-L01",
    "mrsNumber": "MRS-0038-L01",
    "moNumber": "PR-2026-0038",
    "itemCode": "FT-1575-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0005",
    "jwGrnNumber": "GRN-2026-0005",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0038-L02",
    "mrsNumber": "MRS-0038-L02",
    "moNumber": "PR-2026-0038",
    "itemCode": "FT-1575-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0006",
    "jwGrnNumber": "GRN-2026-0006",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0038-L03",
    "mrsNumber": "MRS-0038-L03",
    "moNumber": "PR-2026-0038",
    "itemCode": "FT-1575-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 6,
    "issuedQuantity": 6,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0007",
    "jwGrnNumber": "GRN-2026-0007",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0038-L04",
    "mrsNumber": "MRS-0038-L04",
    "moNumber": "PR-2026-0038",
    "itemCode": "FT-1575-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 6,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0008",
    "jwGrnNumber": "GRN-2026-0008",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0039-L01",
    "mrsNumber": "MRS-0039-L01",
    "moNumber": "PR-2026-0039",
    "itemCode": "FT-1515-CAS",
    "itemName": "Pump Casing",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0009",
    "jwGrnNumber": "GRN-2026-0009",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0039-L02",
    "mrsNumber": "MRS-0039-L02",
    "moNumber": "PR-2026-0039",
    "itemCode": "FT-1515-IMP",
    "itemName": "Impeller",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-A-02",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0010",
    "jwGrnNumber": "GRN-2026-0010",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0039-L03",
    "mrsNumber": "MRS-0039-L03",
    "moNumber": "PR-2026-0039",
    "itemCode": "FT-1515-SHA",
    "itemName": "Pump Shaft",
    "requestedQuantity": 21,
    "issuedQuantity": 0,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_PENDING",
    "materialSourceLabel": "Job Work (Pending IQC)",
    "isJobWorkDone": false,
    "isDirectMaterial": false,
    "isJobWorkPending": true,
    "readyForProduction": false,
    "jwDcNumber": "DC-0011",
    "jwGrnNumber": "GRN-2026-0011",
    "status": "PENDING_APPROVAL",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  },
  {
    "id": "MRS-0039-L04",
    "mrsNumber": "MRS-0039-L04",
    "moNumber": "PR-2026-0039",
    "itemCode": "FT-1515-MOT",
    "itemName": "Motor Assembly",
    "requestedQuantity": 21,
    "issuedQuantity": 21,
    "sourceRack": "RCK-B-01",
    "materialSource": "JOB_WORK_DONE",
    "materialSourceLabel": "Job Work Done (OKST Returned)",
    "isJobWorkDone": true,
    "isDirectMaterial": false,
    "isJobWorkPending": false,
    "readyForProduction": true,
    "jwDcNumber": "DC-0012",
    "jwGrnNumber": "GRN-2026-0012",
    "status": "ISSUED",
    "requestedBy": "EMP002",
    "approvedBy": "Production Supervisor",
    "issuedBy": "Karthik Subbaraj",
    "issuedAt": "2026-01-05T08:30:00Z"
  }
];

export const INITIAL_WIP_OPERATIONS = [
  {
    "id": "WIP-OP-01",
    "pieceSerial": "FT26-FT-1530-CAS-0001",
    "itemCode": "FT-1530-CAS",
    "operation": "Dynamic Balancing & Flange Milling",
    "machineId": "CNC-MILL-02",
    "operator": "Ramesh Balancer",
    "status": "COMPLETED",
    "timestamp": "2026-10-02T11:00:00Z"
  },
  {
    "id": "WIP-OP-02",
    "pieceSerial": "FT26-FT-1530-IMP-0002",
    "itemCode": "FT-1530-IMP",
    "operation": "Impeller Dynamic Balancing",
    "machineId": "CNC-BAL-01",
    "operator": "Ramesh Balancer",
    "status": "COMPLETED",
    "timestamp": "2026-10-02T11:45:00Z"
  },
  {
    "id": "WIP-OP-03",
    "pieceSerial": "FT26-FT-1530-SHA-0003",
    "itemCode": "FT-1530-SHA",
    "operation": "Cylindrical Grinding & Keyway Cutting",
    "machineId": "LATHE-03",
    "operator": "Suresh Machining",
    "status": "IN_PROGRESS",
    "timestamp": "2026-10-02T14:00:00Z"
  }
];

export const INITIAL_PUMP_ASSEMBLIES = [
  {
    "id": "ASM-SMP-0001",
    "assemblyNumber": "ASM-2026-SMP-0001",
    "moNumber": "PR-SMP-0001",
    "pumpSerial": "PUMP-2026-SMP-0001",
    "productModel": "FT-1530-ASM",
    "productCode": "FT-1530-ASM",
    "plannedQuantity": 4,
    "status": "COMPLETED",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-01",
    "plannedEndDate": "2026-10-03",
    "componentsScanned": [
      {
        "itemCode": "FT-1530-CAS",
        "serial": "FT26-FT-1530-CAS-0001",
        "status": "OKST",
        "requiredQty": 5,
        "issuedQty": 5
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-03T00:00:00"
  },
  {
    "id": "ASM-SMP-0002",
    "assemblyNumber": "ASM-2026-SMP-0002",
    "moNumber": "PR-SMP-0002",
    "pumpSerial": "PUMP-2026-SMP-0002",
    "productModel": "FT-1575-ASM",
    "productCode": "FT-1575-ASM",
    "plannedQuantity": 5,
    "status": "IN PROGRESS",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-04",
    "plannedEndDate": "2026-10-06",
    "componentsScanned": [
      {
        "itemCode": "FT-1530-SHA",
        "serial": "FT26-FT-1530-SHA-0001",
        "status": "OKST",
        "requiredQty": 6,
        "issuedQty": 6
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-06T00:00:00"
  },
  {
    "id": "ASM-SMP-0003",
    "assemblyNumber": "ASM-2026-SMP-0003",
    "moNumber": "PR-SMP-0003",
    "pumpSerial": "PUMP-2026-SMP-0003",
    "productModel": "FT-1515-ASM",
    "productCode": "FT-1515-ASM",
    "plannedQuantity": 6,
    "status": "RELEASED",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-07",
    "plannedEndDate": "2026-10-09",
    "componentsScanned": [
      {
        "itemCode": "FT-1530-CAS",
        "serial": "FT26-FT-1530-CAS-0001",
        "status": "OKST",
        "requiredQty": 7,
        "issuedQty": 0
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-09T00:00:00"
  },
  {
    "id": "ASM-SMP-0004",
    "assemblyNumber": "ASM-2026-SMP-0004",
    "moNumber": "PR-SMP-0004",
    "pumpSerial": "PUMP-2026-SMP-0004",
    "productModel": "FT-1143L-ASM",
    "productCode": "FT-1143L-ASM",
    "plannedQuantity": 8,
    "status": "COMPLETED",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-10",
    "plannedEndDate": "2026-10-12",
    "componentsScanned": [
      {
        "itemCode": "FT-1530-SHA",
        "serial": "FT26-FT-1530-SHA-0001",
        "status": "OKST",
        "requiredQty": 9,
        "issuedQty": 9
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-12T00:00:00"
  },
  {
    "id": "ASM-SMP-0005",
    "assemblyNumber": "ASM-2026-SMP-0005",
    "moNumber": "PR-SMP-0005",
    "pumpSerial": "PUMP-2026-SMP-0005",
    "productModel": "FT-1115T-ASM",
    "productCode": "FT-1115T-ASM",
    "plannedQuantity": 10,
    "status": "PLANNED",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-13",
    "plannedEndDate": "2026-10-15",
    "componentsScanned": [
      {
        "itemCode": "FT-1575-CAS",
        "serial": "FT26-FT-1575-CAS-0001",
        "status": "OKST",
        "requiredQty": 11,
        "issuedQty": 0
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-15T00:00:00"
  },
  {
    "id": "ASM-SMP-0006",
    "assemblyNumber": "ASM-2026-SMP-0006",
    "moNumber": "PR-SMP-0006",
    "pumpSerial": "PUMP-2026-SMP-0006",
    "productModel": "FT-CA105-ASM",
    "productCode": "FT-CA105-ASM",
    "plannedQuantity": 3,
    "status": "COMPLETED",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-16",
    "plannedEndDate": "2026-10-18",
    "componentsScanned": [
      {
        "itemCode": "FT-1575-SHA",
        "serial": "FT26-FT-1575-SHA-0001",
        "status": "OKST",
        "requiredQty": 4,
        "issuedQty": 4
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-18T00:00:00"
  },
  {
    "id": "ASM-SMP-0007",
    "assemblyNumber": "ASM-2026-SMP-0007",
    "moNumber": "PR-SMP-0007",
    "pumpSerial": "PUMP-2026-SMP-0007",
    "productModel": "FT-CA102-ASM",
    "productCode": "FT-CA102-ASM",
    "plannedQuantity": 7,
    "status": "IN PROGRESS",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-19",
    "plannedEndDate": "2026-10-21",
    "componentsScanned": [
      {
        "itemCode": "FT-1575-CAS",
        "serial": "FT26-FT-1575-CAS-0001",
        "status": "OKST",
        "requiredQty": 8,
        "issuedQty": 8
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-21T00:00:00"
  },
  {
    "id": "ASM-SMP-0008",
    "assemblyNumber": "ASM-2026-SMP-0008",
    "moNumber": "PR-SMP-0008",
    "pumpSerial": "PUMP-2026-SMP-0008",
    "productModel": "FT-WRA-ASM",
    "productCode": "FT-WRA-ASM",
    "plannedQuantity": 5,
    "status": "PLANNED",
    "plant": "Bangalore Plant",
    "plannedStartDate": "2026-10-22",
    "plannedEndDate": "2026-10-24",
    "componentsScanned": [
      {
        "itemCode": "FT-1575-SHA",
        "serial": "FT26-FT-1575-SHA-0001",
        "status": "OKST",
        "requiredQty": 6,
        "issuedQty": 0
      }
    ],
    "assembledBy": "Anand Assembly Tech",
    "completedAt": "2026-10-24T00:00:00"
  }
];

export const INITIAL_PUMP_TESTS = [
  {
    "id": "PT-SMP-0001",
    "testReportNumber": "PT-2026-SMP-0001",
    "pumpSerial": "PUMP-2026-SMP-0001",
    "moNumber": "ASM-SMP-0001",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-02",
    "testType": "Hydrostatic",
    "parameters": {
      "flowRate": 45,
      "head": 18,
      "current": 2.1,
      "hydrostaticPressure": 5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.2,
      "temperatureC": 35
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-01",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0002",
    "testReportNumber": "PT-2026-SMP-0002",
    "pumpSerial": "PUMP-2026-SMP-0002",
    "moNumber": "ASM-SMP-0002",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-03",
    "testType": "Performance",
    "parameters": {
      "flowRate": 48,
      "head": 20,
      "current": 2.3,
      "hydrostaticPressure": 6,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.4,
      "temperatureC": 36
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-02",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0003",
    "testReportNumber": "PT-2026-SMP-0003",
    "pumpSerial": "PUMP-2026-SMP-0003",
    "moNumber": "ASM-SMP-0003",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-04",
    "testType": "Electrical",
    "parameters": {
      "flowRate": 52,
      "head": 22,
      "current": 2,
      "hydrostaticPressure": 5.5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.1,
      "temperatureC": 34
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-03",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0004",
    "testReportNumber": "PT-2026-SMP-0004",
    "pumpSerial": "PUMP-2026-SMP-0004",
    "moNumber": "ASM-SMP-0004",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-05",
    "testType": "Vibration",
    "parameters": {
      "flowRate": 46,
      "head": 19,
      "current": 2.4,
      "hydrostaticPressure": 6.5,
      "hydrostaticResult": "FAIL",
      "vibrationMmSec": 2.8,
      "temperatureC": 39
    },
    "result": "FAIL",
    "qualityStatus": "QUALITY_HOLD",
    "targetRack": "RED-BIN-01",
    "inspector": "TEST-ENG-01",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0005",
    "testReportNumber": "PT-2026-SMP-0005",
    "pumpSerial": "PUMP-2026-SMP-0005",
    "moNumber": "ASM-SMP-0005",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-06",
    "testType": "Final",
    "parameters": {
      "flowRate": 50,
      "head": 21,
      "current": 2.2,
      "hydrostaticPressure": 5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.3,
      "temperatureC": 35
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-02",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0006",
    "testReportNumber": "PT-2026-SMP-0006",
    "pumpSerial": "PUMP-2026-SMP-0006",
    "moNumber": "ASM-SMP-0006",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-07",
    "testType": "Hydrostatic",
    "parameters": {
      "flowRate": 45,
      "head": 18,
      "current": 2.1,
      "hydrostaticPressure": 5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.2,
      "temperatureC": 35
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-03",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0007",
    "testReportNumber": "PT-2026-SMP-0007",
    "pumpSerial": "PUMP-2026-SMP-0007",
    "moNumber": "ASM-SMP-0007",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-08",
    "testType": "Performance",
    "parameters": {
      "flowRate": 48,
      "head": 20,
      "current": 2.3,
      "hydrostaticPressure": 6,
      "hydrostaticResult": "FAIL",
      "vibrationMmSec": 1.4,
      "temperatureC": 36
    },
    "result": "PENDING",
    "qualityStatus": "QUALITY_HOLD",
    "targetRack": "RED-BIN-01",
    "inspector": "TEST-ENG-01",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0008",
    "testReportNumber": "PT-2026-SMP-0008",
    "pumpSerial": "PUMP-2026-SMP-0008",
    "moNumber": "ASM-SMP-0008",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-09",
    "testType": "Electrical",
    "parameters": {
      "flowRate": 52,
      "head": 22,
      "current": 2,
      "hydrostaticPressure": 5.5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.1,
      "temperatureC": 34
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-02",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0009",
    "testReportNumber": "PT-2026-SMP-0009",
    "pumpSerial": "PUMP-2026-SMP-0001",
    "moNumber": "ASM-SMP-0001",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-10",
    "testType": "Vibration",
    "parameters": {
      "flowRate": 46,
      "head": 19,
      "current": 2.4,
      "hydrostaticPressure": 6.5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 2.8,
      "temperatureC": 39
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-03",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0010",
    "testReportNumber": "PT-2026-SMP-0010",
    "pumpSerial": "PUMP-2026-SMP-0002",
    "moNumber": "ASM-SMP-0002",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-11",
    "testType": "Final",
    "parameters": {
      "flowRate": 50,
      "head": 21,
      "current": 2.2,
      "hydrostaticPressure": 5,
      "hydrostaticResult": "FAIL",
      "vibrationMmSec": 1.3,
      "temperatureC": 35
    },
    "result": "FAIL",
    "qualityStatus": "QUALITY_HOLD",
    "targetRack": "RED-BIN-01",
    "inspector": "TEST-ENG-01",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0011",
    "testReportNumber": "PT-2026-SMP-0011",
    "pumpSerial": "PUMP-2026-SMP-0003",
    "moNumber": "ASM-SMP-0003",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-12",
    "testType": "Hydrostatic",
    "parameters": {
      "flowRate": 45,
      "head": 18,
      "current": 2.1,
      "hydrostaticPressure": 5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.2,
      "temperatureC": 35
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-02",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0012",
    "testReportNumber": "PT-2026-SMP-0012",
    "pumpSerial": "PUMP-2026-SMP-0004",
    "moNumber": "ASM-SMP-0004",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-13",
    "testType": "Performance",
    "parameters": {
      "flowRate": 48,
      "head": 20,
      "current": 2.3,
      "hydrostaticPressure": 6,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.4,
      "temperatureC": 36
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-03",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0013",
    "testReportNumber": "PT-2026-SMP-0013",
    "pumpSerial": "PUMP-2026-SMP-0005",
    "moNumber": "ASM-SMP-0005",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-14",
    "testType": "Electrical",
    "parameters": {
      "flowRate": 52,
      "head": 22,
      "current": 2,
      "hydrostaticPressure": 5.5,
      "hydrostaticResult": "FAIL",
      "vibrationMmSec": 1.1,
      "temperatureC": 34
    },
    "result": "PENDING",
    "qualityStatus": "QUALITY_HOLD",
    "targetRack": "RED-BIN-01",
    "inspector": "TEST-ENG-01",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0014",
    "testReportNumber": "PT-2026-SMP-0014",
    "pumpSerial": "PUMP-2026-SMP-0006",
    "moNumber": "ASM-SMP-0006",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-15",
    "testType": "Vibration",
    "parameters": {
      "flowRate": 46,
      "head": 19,
      "current": 2.4,
      "hydrostaticPressure": 6.5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 2.8,
      "temperatureC": 39
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-02",
    "remarks": "Synthetic website test record"
  },
  {
    "id": "PT-SMP-0015",
    "testReportNumber": "PT-2026-SMP-0015",
    "pumpSerial": "PUMP-2026-SMP-0007",
    "moNumber": "ASM-SMP-0007",
    "productModel": "Transformer Oil Pump Assembly",
    "testDate": "2026-10-16",
    "testType": "Final",
    "parameters": {
      "flowRate": 50,
      "head": 21,
      "current": 2.2,
      "hydrostaticPressure": 5,
      "hydrostaticResult": "PASS",
      "vibrationMmSec": 1.3,
      "temperatureC": 35
    },
    "result": "PASS",
    "qualityStatus": "READY_FOR_DISPATCH",
    "targetRack": "FG-RACK-01",
    "inspector": "TEST-ENG-03",
    "remarks": "Synthetic website test record"
  }
];

export const INITIAL_FASTENER_COUNTS = [
  {
    "id": "FC-SMP-0001",
    "assemblyId": "ASM-SMP-0001",
    "itemCode": "FT-1530-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 25,
    "unitWeightG": 2.5,
    "calculatedCount": 10,
    "verifiedCount": 10,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-01",
    "countedAt": "2026-10-03T10:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0002",
    "assemblyId": "ASM-SMP-0002",
    "itemCode": "FT-1530-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 29.5,
    "unitWeightG": 2.75,
    "calculatedCount": 10,
    "verifiedCount": 10,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-02",
    "countedAt": "2026-10-03T11:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0003",
    "assemblyId": "ASM-SMP-0003",
    "itemCode": "FT-1530-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 34,
    "unitWeightG": 3,
    "calculatedCount": 11,
    "verifiedCount": 11,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-03",
    "countedAt": "2026-10-03T12:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0004",
    "assemblyId": "ASM-SMP-0004",
    "itemCode": "FT-1530-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 38.5,
    "unitWeightG": 3.25,
    "calculatedCount": 11,
    "verifiedCount": 11,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-01",
    "countedAt": "2026-10-03T13:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0005",
    "assemblyId": "ASM-SMP-0005",
    "itemCode": "FT-1575-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 43,
    "unitWeightG": 2.5,
    "calculatedCount": 17,
    "verifiedCount": 17,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-02",
    "countedAt": "2026-10-03T14:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0006",
    "assemblyId": "ASM-SMP-0006",
    "itemCode": "FT-1575-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 47.5,
    "unitWeightG": 2.75,
    "calculatedCount": 17,
    "verifiedCount": 17,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-03",
    "countedAt": "2026-10-03T15:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0007",
    "assemblyId": "ASM-SMP-0007",
    "itemCode": "FT-1575-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 25,
    "unitWeightG": 3,
    "calculatedCount": 8,
    "verifiedCount": 8,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-01",
    "countedAt": "2026-10-03T16:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0008",
    "assemblyId": "ASM-SMP-0008",
    "itemCode": "FT-1575-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 29.5,
    "unitWeightG": 3.25,
    "calculatedCount": 9,
    "verifiedCount": 9,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-02",
    "countedAt": "2026-10-03T17:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0009",
    "assemblyId": "ASM-SMP-0001",
    "itemCode": "FT-1530-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 34,
    "unitWeightG": 2.5,
    "calculatedCount": 13,
    "verifiedCount": 13,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-03",
    "countedAt": "2026-10-03T18:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0010",
    "assemblyId": "ASM-SMP-0002",
    "itemCode": "FT-1530-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 38.5,
    "unitWeightG": 2.75,
    "calculatedCount": 14,
    "verifiedCount": 14,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-01",
    "countedAt": "2026-10-03T19:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0011",
    "assemblyId": "ASM-SMP-0003",
    "itemCode": "FT-1530-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 43,
    "unitWeightG": 3,
    "calculatedCount": 14,
    "verifiedCount": 14,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-02",
    "countedAt": "2026-10-03T20:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0012",
    "assemblyId": "ASM-SMP-0004",
    "itemCode": "FT-1530-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 47.5,
    "unitWeightG": 3.25,
    "calculatedCount": 14,
    "verifiedCount": 14,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-03",
    "countedAt": "2026-10-03T21:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0013",
    "assemblyId": "ASM-SMP-0005",
    "itemCode": "FT-1575-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 25,
    "unitWeightG": 2.5,
    "calculatedCount": 10,
    "verifiedCount": 10,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-01",
    "countedAt": "2026-10-03T22:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0014",
    "assemblyId": "ASM-SMP-0006",
    "itemCode": "FT-1575-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 29.5,
    "unitWeightG": 2.75,
    "calculatedCount": 10,
    "verifiedCount": 10,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-02",
    "countedAt": "2026-10-03T23:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0015",
    "assemblyId": "ASM-SMP-0007",
    "itemCode": "FT-1575-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 34,
    "unitWeightG": 3,
    "calculatedCount": 11,
    "verifiedCount": 11,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-03",
    "countedAt": "2026-10-04T00:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0016",
    "assemblyId": "ASM-SMP-0008",
    "itemCode": "FT-1575-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 38.5,
    "unitWeightG": 3.25,
    "calculatedCount": 11,
    "verifiedCount": 11,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-01",
    "countedAt": "2026-10-04T01:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0017",
    "assemblyId": "ASM-SMP-0001",
    "itemCode": "FT-1530-CAS",
    "description": "Pump Casing",
    "countMethod": "Weight Based",
    "sampleWeightG": 43,
    "unitWeightG": 2.5,
    "calculatedCount": 17,
    "verifiedCount": 17,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-02",
    "countedAt": "2026-10-04T02:00:00",
    "status": "Verified"
  },
  {
    "id": "FC-SMP-0018",
    "assemblyId": "ASM-SMP-0002",
    "itemCode": "FT-1530-SHA",
    "description": "Pump Shaft",
    "countMethod": "Weight Based",
    "sampleWeightG": 47.5,
    "unitWeightG": 2.75,
    "calculatedCount": 17,
    "verifiedCount": 17,
    "varianceCount": 0,
    "uom": "PCS",
    "countedBy": "STORE-03",
    "countedAt": "2026-10-04T03:00:00",
    "status": "Verified"
  }
];

export const INITIAL_SALES_DISPATCHES = [
  {
    "id": "DSP-26-0031",
    "dispatchNumber": "DSP-26-0031",
    "pumpSerial": "PUMP-2026-SMP-0001",
    "customerName": "Apex Petrochem Industries",
    "customerPo": "APEX-PO-2026-904",
    "invoiceNumber": "INV-2026-0811",
    "dispatchDate": "2026-11-06",
    "deliveryDate": "2026-11-08",
    "vehicleNumber": "KA-01-MJ-9912",
    "status": "DELIVERED",
    "courierOrDriver": "FastTrack Logistics",
    "destinationCity": "Mangaluru SEZ",
    "deliveredSignOff": "R. K. Sharma (Apex Petrochem)",
    "dispatchedBy": "Karthik Subbaraj"
  }
];

export const INITIAL_PIECE_IDENTITIES_JW_PROD = [
  {
    "id": "PIECE-FT26-FT-1530-CAS-0001",
    "componentId": "FT26-FT-1530-CAS-0001",
    "itemCode": "FT-1530-CAS",
    "itemName": "Pump Casing",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "RJST",
    "stopFlag": true,
    "custodyLocation": "RED_BIN",
    "lifecycleStatus": "REJECTED",
    "currentRack": "Q01-R01-B01",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0001",
      "poNumber": "PO0001",
      "receiptDate": "2026-03-04",
      "currentLocation": "RACK-01-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1530-IMP-0002",
    "componentId": "FT26-FT-1530-IMP-0002",
    "itemCode": "FT-1530-IMP",
    "itemName": "Impeller",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "OKST",
    "stopFlag": false,
    "custodyLocation": "STORES",
    "lifecycleStatus": "STORED",
    "currentRack": "RACK-02-A",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0001",
      "poNumber": "PO0001",
      "receiptDate": "2026-03-04",
      "currentLocation": "RACK-02-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1530-SHA-0003",
    "componentId": "FT26-FT-1530-SHA-0003",
    "itemCode": "FT-1530-SHA",
    "itemName": "Pump Shaft",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "OKST",
    "stopFlag": false,
    "custodyLocation": "STORES",
    "lifecycleStatus": "STORED",
    "currentRack": "RACK-01-A",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0001",
      "poNumber": "PO0001",
      "receiptDate": "2026-03-04",
      "currentLocation": "RACK-01-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1530-MOT-0004",
    "componentId": "FT26-FT-1530-MOT-0004",
    "itemCode": "FT-1530-MOT",
    "itemName": "Motor Assembly",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "RJST",
    "stopFlag": true,
    "custodyLocation": "RED_BIN",
    "lifecycleStatus": "REJECTED",
    "currentRack": "Q01-R01-B01",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0001",
      "poNumber": "PO0001",
      "receiptDate": "2026-03-04",
      "currentLocation": "RACK-02-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1575-CAS-0005",
    "componentId": "FT26-FT-1575-CAS-0005",
    "itemCode": "FT-1575-CAS",
    "itemName": "Pump Casing",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "OKST",
    "stopFlag": false,
    "custodyLocation": "STORES",
    "lifecycleStatus": "STORED",
    "currentRack": "RACK-01-A",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0002",
      "poNumber": "PO0002",
      "receiptDate": "2026-03-07",
      "currentLocation": "RACK-01-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1575-IMP-0006",
    "componentId": "FT26-FT-1575-IMP-0006",
    "itemCode": "FT-1575-IMP",
    "itemName": "Impeller",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "OKST",
    "stopFlag": false,
    "custodyLocation": "STORES",
    "lifecycleStatus": "STORED",
    "currentRack": "RACK-02-A",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0002",
      "poNumber": "PO0002",
      "receiptDate": "2026-03-07",
      "currentLocation": "RACK-02-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1575-SHA-0007",
    "componentId": "FT26-FT-1575-SHA-0007",
    "itemCode": "FT-1575-SHA",
    "itemName": "Pump Shaft",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "RJST",
    "stopFlag": true,
    "custodyLocation": "RED_BIN",
    "lifecycleStatus": "REJECTED",
    "currentRack": "Q01-R01-B01",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0002",
      "poNumber": "PO0002",
      "receiptDate": "2026-03-07",
      "currentLocation": "RACK-01-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1575-MOT-0008",
    "componentId": "FT26-FT-1575-MOT-0008",
    "itemCode": "FT-1575-MOT",
    "itemName": "Motor Assembly",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "OKST",
    "stopFlag": false,
    "custodyLocation": "STORES",
    "lifecycleStatus": "STORED",
    "currentRack": "RACK-02-A",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0002",
      "poNumber": "PO0002",
      "receiptDate": "2026-03-07",
      "currentLocation": "RACK-02-A"
    }
  },
  {
    "id": "PIECE-FT26-FT-1515-CAS-0009",
    "componentId": "FT26-FT-1515-CAS-0009",
    "itemCode": "FT-1515-CAS",
    "itemName": "Pump Casing",
    "vendorName": "Apex Mechanical Works",
    "qualityStatus": "OKST",
    "stopFlag": false,
    "custodyLocation": "STORES",
    "lifecycleStatus": "STORED",
    "currentRack": "RACK-01-A",
    "batchNumber": "BATCH-001",
    "tags": {
      "grnNumber": "GRN0003",
      "poNumber": "PO0003",
      "receiptDate": "2026-03-10",
      "currentLocation": "RACK-01-A"
    }
  }
];

export const INITIAL_STOCK_LEDGER_JW_PROD = [
  {
    "ledger_id": "SL-JW-01",
    "date": "2026-03-04",
    "item_code": "FT-1530-CAS",
    "item_name": "Pump Casing",
    "transaction_type": "JOB_WORK_ISSUE_OUT",
    "from_location": "RCK-A-01",
    "to_location": "SUBCON-VEN002",
    "qty_in": 0,
    "qty_out": 6,
    "balance_qty": 114,
    "reference_doc": "DC-0001",
    "remarks": "Dispatched 6 casing units to Apex Foundries for precision CNC boring"
  },
  {
    "ledger_id": "SL-JW-02",
    "date": "2026-03-04",
    "item_code": "FT-1530-CAS",
    "item_name": "Pump Casing",
    "transaction_type": "JOB_WORK_RETURN_OKST",
    "from_location": "SUBCON-VEN002",
    "to_location": "RCK-A-01",
    "qty_in": 6,
    "qty_out": 0,
    "balance_qty": 120,
    "reference_doc": "GRN-2026-0001",
    "remarks": "Received 6 conforming casings into Stores OKST Putaway"
  },
  {
    "ledger_id": "SL-JW-03",
    "date": "2026-03-24",
    "item_code": "FT-1515-CAS",
    "item_name": "Pump Casing",
    "transaction_type": "JOB_WORK_RETURN_RJST",
    "from_location": "SUBCON-VEN002",
    "to_location": "Q01-R01-B01",
    "qty_in": 1,
    "qty_out": 0,
    "balance_qty": 1,
    "reference_doc": "RJST-2026-0009",
    "remarks": "Received 1 rejected piece with dimensional variation. Staged in Red Bin with Stop Flag."
  },
  {
    "ledger_id": "SL-PROD-01",
    "date": "2026-10-01",
    "item_code": "FT-1530-CAS",
    "item_name": "Pump Casing",
    "transaction_type": "MATERIAL_ISSUE_TO_WIP",
    "from_location": "RCK-A-01",
    "to_location": "PRODUCTION_WIP",
    "qty_in": 0,
    "qty_out": 5,
    "balance_qty": 115,
    "reference_doc": "MRS-PR-2026-0001",
    "remarks": "Issued 5 casings from rack RCK-A-01 to Production Assembly ASM-2026-SMP-0001"
  },
  {
    "ledger_id": "SL-PROD-02",
    "date": "2026-10-03",
    "item_code": "FT-1530-ASM",
    "item_name": "Transformer Oil Pump Assembly",
    "transaction_type": "ASSEMBLY_CONSUMPTION",
    "from_location": "PRODUCTION_WIP",
    "to_location": "PUMP-2026-SMP-0001",
    "qty_in": 4,
    "qty_out": 0,
    "balance_qty": 4,
    "reference_doc": "ASM-2026-SMP-0001",
    "remarks": "Completed pump assembly ASM-2026-SMP-0001 with serialized casing components"
  },
  {
    "ledger_id": "SL-PROD-03",
    "date": "2026-10-03",
    "item_code": "FT-1530-ASM",
    "item_name": "Transformer Oil Pump Assembly",
    "transaction_type": "PUMP_TEST_PASS_FG",
    "from_location": "TEST_BAY_01",
    "to_location": "FG-RACK-01",
    "qty_in": 1,
    "qty_out": 0,
    "balance_qty": 1,
    "reference_doc": "PT-2026-SMP-0001",
    "remarks": "Hydrostatic performance test PASS (Flow 45 LPM, Head 18m, Pressure 5 bar). Stored in FG-RACK-01"
  }
];
