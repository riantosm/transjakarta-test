/** Bentuk dasar respons JSON:API dari MBTA v3 (https://api-v3.mbta.com). */

export interface JsonApiIdentifier<TType extends string = string> {
  id: string;
  type: TType;
}

export interface JsonApiRelationship<TType extends string = string> {
  data: JsonApiIdentifier<TType> | null;
}

export interface JsonApiResource<
  TType extends string,
  TAttributes,
  TRelationships extends Record<string, JsonApiRelationship> = Record<string, JsonApiRelationship>,
> {
  id: string;
  type: TType;
  attributes: TAttributes;
  relationships?: Partial<TRelationships>;
}

/** Link pagination. MBTA tidak mengirim `meta.total`; `last` dipakai untuk menghitung jumlah halaman. */
export interface JsonApiLinks {
  first?: string;
  last?: string;
  next?: string;
  prev?: string;
  self?: string;
}

export interface JsonApiListResponse<TData, TIncluded = JsonApiResource<string, unknown>> {
  data: TData[];
  included?: TIncluded[];
  links?: JsonApiLinks;
}

export interface JsonApiSingleResponse<TData, TIncluded = JsonApiResource<string, unknown>> {
  data: TData;
  included?: TIncluded[];
}

export interface JsonApiErrorObject {
  status?: string;
  code?: string;
  detail?: string;
}

export interface JsonApiErrorResponse {
  errors?: JsonApiErrorObject[];
}
