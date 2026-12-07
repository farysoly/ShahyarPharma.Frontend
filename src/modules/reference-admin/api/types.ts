export interface AuditUserView {
  readonly id: number;
  readonly displayName: string;
}

export interface AuditStampView {
  readonly createdAtUtc: string;
  readonly createdBy: AuditUserView | null;
  readonly modifiedAtUtc: string;
  readonly modifiedBy: AuditUserView | null;
}

export interface NumberCounterView {
  readonly periodKey: string;
  readonly lastValue: number;
}

export interface NumberSeriesView {
  readonly id: number;
  readonly code: string;
  readonly nameFa: string;
  readonly pattern: string;
  readonly resetPolicy: string;
  readonly isActive: boolean;
  readonly counters: readonly NumberCounterView[];
  readonly audit: AuditStampView;
  readonly rowVersion: string;
}

export interface CreateNumberSeriesCommand {
  readonly code: string | null;
  readonly nameFa: string;
  readonly pattern: string;
  readonly resetPolicy: string;
}

export interface UpdateNumberSeriesRequest {
  readonly nameFa: string;
  readonly pattern: string;
  readonly changeReason: string | null;
}

export interface LookupTypeView {
  readonly code: string;
  readonly titleFa: string;
  readonly titleEn: string | null;
  readonly description: string | null;
  readonly isReadOnly: boolean;
  readonly itemCount: number;
  readonly activeItemCount: number;
}

export interface LookupLabelsView {
  readonly fa: string;
  readonly en: string | null;
}

export interface LookupView {
  readonly typeCode: string;
  readonly items: readonly LookupEntryView[];
}

export interface LookupEntryView {
  readonly id: number | null;
  readonly code: string;
  readonly labels: LookupLabelsView;
  readonly sortOrder: number;
  readonly isActive: boolean;
  readonly isSystem: boolean;
  readonly systemMeaning: string | null;
  readonly attributes: Readonly<Record<string, string>>;
  readonly rowVersion: string | null;
}

export interface CreateLookupItemRequest {
  readonly code: string | null;
  readonly labelFa: string;
  readonly labelEn: string | null;
  readonly sortOrder: number;
  readonly attributes: Readonly<Record<string, string>> | null;
}

export interface UpdateLookupItemRequest {
  readonly labelFa: string;
  readonly labelEn: string | null;
  readonly sortOrder: number;
  readonly attributes: Readonly<Record<string, string>> | null;
  readonly changeReason: string | null;
}

export interface ChangeReasonBody {
  readonly changeReason: string | null;
}

export interface UnitConversionView {
  readonly id: number;
  readonly fromUnitCode: string;
  readonly toUnitCode: string;
  readonly factor: string;
  readonly isActive: boolean;
  readonly audit: AuditStampView;
  readonly rowVersion: string;
}

export interface PagedUnitConversions {
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
  readonly items: readonly UnitConversionView[];
}

export interface ListUnitConversionsParams {
  readonly page?: number;
  readonly pageSize?: number;
  readonly sort?: string;
  readonly unitCode?: string;
  readonly isActive?: boolean;
}

export interface CreateUnitConversionCommand {
  readonly fromUnitCode: string;
  readonly toUnitCode: string;
  readonly factor: string;
}

export interface UpdateUnitConversionRequest {
  readonly factor: string;
  readonly changeReason: string | null;
}
