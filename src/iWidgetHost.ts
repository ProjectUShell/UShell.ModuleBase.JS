import { SchemaRoot } from 'fusefx-modeldescription';
import { IDataSource } from './iDataSource';
import { UsecaseState } from './usecaseState';
import { IDataSourceManagerWidget } from './IDataSourceManager';

export interface IWidgetHost extends IDataSourceManagerWidget {
  populateChangedState(changedState: UsecaseState): void;

  subscribeEvent(name: string, subscriber: (args: object) => void): void;
  fireEvent(name: string, args: object): void;

  /**
   * OPTIONAL (since 2.0): closes the current use case (its tab or modal), e.g. after saving. Fixed use
   * cases stay open. Check for presence: `widgetHost.closeUsecase?.()`.
   */
  closeUsecase?(): void;

  /**
   * Tries to retieve an access token and returns it. If there is alredy a valid token for the gibe source,
   * then it will be retunred directly. Timedout tokens will automatically renewed before returnim them.
   * A return-value of null indicates, that the operation needs to be canceled, beacause of authentication failure
   * during token retrival...
   * @param tokenSourceUid a UUID/GUID addressing the source where the token should be retieved from
   */
  getAccessToken(tokenSourceUid: string): Promise<{ token: string; content: object } | null>;

  getDataSource(dataSourceUid: string): Promise<IDataSource>;
  getDataSourceForEntity(entityName: string, storeName?: string): IDataSource;

  getServiceByName<TService extends object>(serviceName: string, tokenSourceUid?: string): TService;
  createServiceProxy<TService extends object>(serviceUrl: string, tokenSourceUid?: string): TService;

  tryGetModuleBaseUrl(usecaseKey: string): string | null;

  /**
   * informs about the global (application-wide) preference,
   * on which side each wiget should render its own dedicated
   * navigation panel (if there is one)
   */
  get allignWidgetNavPanelLeft(): boolean;
}
