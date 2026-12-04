import {
  masterDataActivateCustomer,
  masterDataActivateItem,
  masterDataActivateSupplier,
  masterDataCreateApprovedSource,
  masterDataCreateBatchSize,
  masterDataCreateBom,
  masterDataCreateBomLine,
  masterDataCreateCustomer,
  masterDataCreateItem,
  masterDataCreateNextBomVersion,
  masterDataCreateNextSpecVersion,
  masterDataCreateSpec,
  masterDataCreateSpecTest,
  masterDataCreateSupplier,
  masterDataDeactivateBatchSize,
  masterDataDeactivateBomLine,
  masterDataDeactivateCustomer,
  masterDataDeactivateItem,
  masterDataDeactivateSpecTest,
  masterDataDeactivateSupplier,
  masterDataExplodeBom,
  masterDataGetApprovedSource,
  masterDataGetBom,
  masterDataGetCustomer,
  masterDataGetItem,
  masterDataGetProduct,
  masterDataGetSpec,
  masterDataGetSupplier,
  masterDataListApprovedSources,
  masterDataListBatchSizes,
  masterDataListBomLines,
  masterDataListBoms,
  masterDataListCustomers,
  masterDataListItems,
  masterDataListProducts,
  masterDataListSpecs,
  masterDataListSuppliers,
  masterDataTransitionApprovedSource,
  masterDataTransitionBom,
  masterDataTransitionSpec,
  masterDataUpdateApprovedSource,
  masterDataUpdateBatchSize,
  masterDataUpdateBom,
  masterDataUpdateBomLine,
  masterDataUpdateCustomer,
  masterDataUpdateItem,
  masterDataUpdateProduct,
  masterDataUpdateSpecTest,
  masterDataUpdateSupplier,
} from '../../../shared/api/generated/endpoints';

/** @api-client master_data_listItems */
export const listItems = masterDataListItems;
/** @api-client master_data_getItem */
export const getItem = masterDataGetItem;
/** @api-client master_data_createItem */
export const createItem = masterDataCreateItem;
/** @api-client master_data_updateItem */
export const updateItem = masterDataUpdateItem;
/** @api-client master_data_activateItem */
export const activateItem = masterDataActivateItem;
/** @api-client master_data_deactivateItem */
export const deactivateItem = masterDataDeactivateItem;
/** @api-client master_data_listProducts */
export const listProducts = masterDataListProducts;
/** @api-client master_data_getProduct */
export const getProduct = masterDataGetProduct;
/** @api-client master_data_updateProduct */
export const updateProduct = masterDataUpdateProduct;
/** @api-client master_data_listBatchSizes */
export const listBatchSizes = masterDataListBatchSizes;
/** @api-client master_data_createBatchSize */
export const createBatchSize = masterDataCreateBatchSize;
/** @api-client master_data_updateBatchSize */
export const updateBatchSize = masterDataUpdateBatchSize;
/** @api-client master_data_deactivateBatchSize */
export const deactivateBatchSize = masterDataDeactivateBatchSize;
/** @api-client master_data_listBoms */
export const listBoms = masterDataListBoms;
/** @api-client master_data_getBom */
export const getBom = masterDataGetBom;
/** @api-client master_data_createBom */
export const createBom = masterDataCreateBom;
/** @api-client master_data_updateBom */
export const updateBom = masterDataUpdateBom;
/** @api-client master_data_createNextBomVersion */
export const createNextBomVersion = masterDataCreateNextBomVersion;
/** @api-client master_data_transitionBom */
export const transitionBom = masterDataTransitionBom;
/** @api-client master_data_explodeBom */
export const explodeBom = masterDataExplodeBom;
/** @api-client master_data_listBomLines */
export const listBomLines = masterDataListBomLines;
/** @api-client master_data_createBomLine */
export const createBomLine = masterDataCreateBomLine;
/** @api-client master_data_updateBomLine */
export const updateBomLine = masterDataUpdateBomLine;
/** @api-client master_data_deactivateBomLine */
export const deactivateBomLine = masterDataDeactivateBomLine;
/** @api-client master_data_listSuppliers */
export const listSuppliers = masterDataListSuppliers;
/** @api-client master_data_getSupplier */
export const getSupplier = masterDataGetSupplier;
/** @api-client master_data_createSupplier */
export const createSupplier = masterDataCreateSupplier;
/** @api-client master_data_updateSupplier */
export const updateSupplier = masterDataUpdateSupplier;
/** @api-client master_data_activateSupplier */
export const activateSupplier = masterDataActivateSupplier;
/** @api-client master_data_deactivateSupplier */
export const deactivateSupplier = masterDataDeactivateSupplier;
/** @api-client master_data_listApprovedSources */
export const listApprovedSources = masterDataListApprovedSources;
/** @api-client master_data_getApprovedSource */
export const getApprovedSource = masterDataGetApprovedSource;
/** @api-client master_data_createApprovedSource */
export const createApprovedSource = masterDataCreateApprovedSource;
/** @api-client master_data_updateApprovedSource */
export const updateApprovedSource = masterDataUpdateApprovedSource;
/** @api-client master_data_transitionApprovedSource */
export const transitionApprovedSource = masterDataTransitionApprovedSource;
/** @api-client master_data_listSpecs */
export const listSpecs = masterDataListSpecs;
/** @api-client master_data_getSpec */
export const getSpec = masterDataGetSpec;
/** @api-client master_data_createSpec */
export const createSpec = masterDataCreateSpec;
/** @api-client master_data_createNextSpecVersion */
export const createNextSpecVersion = masterDataCreateNextSpecVersion;
/** @api-client master_data_createSpecTest */
export const createSpecTest = masterDataCreateSpecTest;
/** @api-client master_data_updateSpecTest */
export const updateSpecTest = masterDataUpdateSpecTest;
/** @api-client master_data_deactivateSpecTest */
export const deactivateSpecTest = masterDataDeactivateSpecTest;
/** @api-client master_data_transitionSpec */
export const transitionSpec = masterDataTransitionSpec;
/** @api-client master_data_listCustomers */
export const listCustomers = masterDataListCustomers;
/** @api-client master_data_getCustomer */
export const getCustomer = masterDataGetCustomer;
/** @api-client master_data_createCustomer */
export const createCustomer = masterDataCreateCustomer;
/** @api-client master_data_updateCustomer */
export const updateCustomer = masterDataUpdateCustomer;
/** @api-client master_data_activateCustomer */
export const activateCustomer = masterDataActivateCustomer;
/** @api-client master_data_deactivateCustomer */
export const deactivateCustomer = masterDataDeactivateCustomer;
