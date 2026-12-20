import { EntitySchema } from 'fusefx-modeldescription';
import { PagingParams, PaginatedList, LogicalExpression, SortingField } from 'fusefx-repositorycontract';

export interface IDataSource {
  // TODO: transformation to a state of max compatibility to UDAS-standard WIP

  dataSourceUid: string;
  entitySchema?: EntitySchema;

  // if null, the action is not supported!
  readonly entityFactoryMethod: () => any;
  readonly entityUpdateMethod: (entity: any[]) => Promise<boolean>;
  readonly entityInsertMethod: (entity: any[]) => Promise<boolean>;
  readonly entityDeleteMethod: (entity: any[]) => Promise<boolean>;

  // getRecordCount(): Observable<number>;

  extractIdentityFrom(entity: object): object;
  containsIdentityOf(entity: object): Promise<boolean>;

  getRecords(
    filter?: LogicalExpression,
    pagingParams?: PagingParams,
    sortingParams?: SortingField[],
  ): Promise<PaginatedList>;
  getRecord(identityFields: object): Promise<object>;
  getEntityRefs(
    filter?: LogicalExpression,
    pagingParams?: PagingParams,
    sortingParams?: SortingField[],
  ): Promise<PaginatedList>;

  // ---------------------------------------------------------------- optional (since 2.0)
  // Consumers must check for presence: `if (ds.count) ...`. Data sources that cannot provide an
  // operation leave it undefined.

  /** OPTIONAL: number of records matching the filter (FUSE-fx `Count`) */
  count?(filter?: LogicalExpression): Promise<number>;

  /** OPTIONAL: what the backend supports (FUSE-fx `GetCapabilities`) */
  getCapabilities?(): Promise<IDataSourceCapabilities>;

  /**
   * OPTIONAL: free text search of the backend (FUSE-fx `GetEntitiesBySearchExpression` + `CountBySearchExpression`),
   * e.g. for the search field of a generic table. Only usable when `getCapabilities()` reports
   * `supportsSearchExpressions`; the interpretation of the text is up to the backend.
   */
  getRecordsBySearchExpression?(
    searchExpression: string,
    pagingParams?: PagingParams,
    sortingParams?: SortingField[],
  ): Promise<PaginatedList>;

  /**
   * OPTIONAL: sets the same values in several records (FUSE-fx `MassupdateByKeys`) and returns the keys of
   * the changed records. Only usable when `getCapabilities()` reports `supportsMassupdate`; `fields` must
   * not contain key fields.
   */
  massupdateByKeys?(keys: any[], fields: { [fieldName: string]: any }): Promise<any[]>;

  /**
   * OPTIONAL: sets the same values in all records matching the filter (FUSE-fx `Massupdate`) and returns
   * the keys of the changed records. Only usable when `getCapabilities()` reports `supportsMassupdate`.
   */
  massupdate?(filter: LogicalExpression, fields: { [fieldName: string]: any }): Promise<any[]>;
}

/** what a data source supports (see FUSE-fx `RepositoryCapabilities`); undefined = unknown */
export interface IDataSourceCapabilities {
  canRead?: boolean;
  canUpdate?: boolean;
  canAdd?: boolean;
  canDelete?: boolean;
  supportsMassupdate?: boolean;
  supportsKeyUpdate?: boolean;
  /** `getRecordsBySearchExpression` can be used */
  supportsSearchExpressions?: boolean;
}
