import {
  inventoryCreateDispenseRecord,
  inventoryCreateLocation,
  inventoryCreateMaterialRequestFromBatch,
  inventoryGetDispenseSettings,
  inventoryGetFefoProposal,
  inventoryGetLocation,
  inventoryGetLot,
  inventoryGetLotLabel,
  inventoryGetMaterialRequest,
  inventoryGetStockReport,
  inventoryListDispenseRecords,
  inventoryListLocations,
  inventoryListLotContainers,
  inventoryListLots,
  inventoryListLotTransactions,
  inventoryListMaterialRequests,
  inventoryListOpeningBalances,
  inventoryMoveContainer,
  inventoryPostOpeningBalance,
  inventoryPrintDispensingLabel,
  inventoryPrintIssueNote,
  inventoryPrintReturnLabel,
  inventoryRejectDispenseRecord,
  inventoryReturnDispenseSurplus,
  inventorySaveAllocations,
  inventorySetLocationActive,
  inventoryTransitionLot,
  inventoryTransitionMaterialRequest,
  inventoryUpdateDispenseSettings,
  inventoryUpdateLocation,
  inventoryVerifyDispenseRecord,
} from '../../../shared/api/generated/endpoints';

/** @api-client inventory_listLots */
export const listLots = inventoryListLots;
/** @api-client inventory_getLot */
export const getLot = inventoryGetLot;
/** @api-client inventory_listLotContainers */
export const listLotContainers = inventoryListLotContainers;
/** @api-client inventory_listLotTransactions */
export const listLotTransactions = inventoryListLotTransactions;
/** @api-client inventory_transitionLot */
export const transitionLot = inventoryTransitionLot;
/** @api-client inventory_getLotLabel */
export const getLotLabel = inventoryGetLotLabel;
/** @api-client inventory_listLocations */
export const listLocations = inventoryListLocations;
/** @api-client inventory_getLocation */
export const getLocation = inventoryGetLocation;
/** @api-client inventory_createLocation */
export const createLocation = inventoryCreateLocation;
/** @api-client inventory_updateLocation */
export const updateLocation = inventoryUpdateLocation;
/** @api-client inventory_setLocationActive */
export const setLocationActive = inventorySetLocationActive;
/** @api-client inventory_moveContainer */
export const moveContainer = inventoryMoveContainer;
/** @api-client inventory_getStockReport */
export const getStockReport = inventoryGetStockReport;
/** @api-client inventory_postOpeningBalance */
export const postOpeningBalance = inventoryPostOpeningBalance;
/** @api-client inventory_listOpeningBalances */
export const listOpeningBalances = inventoryListOpeningBalances;
/** @api-client inventory_listMaterialRequests */
export const listMaterialRequests = inventoryListMaterialRequests;
/** @api-client inventory_getMaterialRequest */
export const getMaterialRequest = inventoryGetMaterialRequest;
/** @api-client inventory_createMaterialRequestFromBatch */
export const createMaterialRequestFromBatch = inventoryCreateMaterialRequestFromBatch;
/** @api-client inventory_getFefoProposal */
export const getFefoProposal = inventoryGetFefoProposal;
/** @api-client inventory_saveAllocations */
export const saveAllocations = inventorySaveAllocations;
/** @api-client inventory_transitionMaterialRequest */
export const transitionMaterialRequest = inventoryTransitionMaterialRequest;
/** @api-client inventory_listDispenseRecords */
export const listDispenseRecords = inventoryListDispenseRecords;
/** @api-client inventory_createDispenseRecord */
export const createDispenseRecord = inventoryCreateDispenseRecord;
/** @api-client inventory_verifyDispenseRecord */
export const verifyDispenseRecord = inventoryVerifyDispenseRecord;
/** @api-client inventory_printIssueNote */
export const printIssueNote = inventoryPrintIssueNote;
/** @api-client inventory_rejectDispenseRecord */
export const rejectDispenseRecord = inventoryRejectDispenseRecord;
/** @api-client inventory_returnDispenseSurplus */
export const returnDispenseSurplus = inventoryReturnDispenseSurplus;
/** @api-client inventory_printDispensingLabel */
export const printDispensingLabel = inventoryPrintDispensingLabel;
/** @api-client inventory_printReturnLabel */
export const printReturnLabel = inventoryPrintReturnLabel;
/** @api-client inventory_getDispenseSettings */
export const getDispenseSettings = inventoryGetDispenseSettings;
/** @api-client inventory_updateDispenseSettings */
export const updateDispenseSettings = inventoryUpdateDispenseSettings;
