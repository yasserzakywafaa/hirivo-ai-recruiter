import { PagingInfo } from "./api";
import { WithId } from "mongodb";

export type DocumentWithId = WithId<Document>;

export interface Metadata {
  totalCount: number;
  pageNumber: number;
  pageSize: number;
}

export interface AggregationResult {
  metadata: Metadata[];
  results: DocumentWithId[];
  paging?: PagingInfo;
}

export interface SalesContact {
  name: string;
  email: string;
  companyName: string;
  phoneNumber: string;
  createdAt: Date;
}
