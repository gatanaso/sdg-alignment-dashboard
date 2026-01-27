import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import {
  CompanyEntity,
  CompanySdgAlignment,
  ProductEntity,
  Sdg,
} from '@sdg-alignment/shared-types';

export const api = createApi({
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1',
  }),
  endpoints: (builder) => ({
    // SDGs
    getSdgs: builder.query<Array<Sdg>, void>({
      query: () => '/sdgs',
    }),
    getSdgById: builder.query<Sdg, string>({
      query: (id: string) => `/sdgs/${id}`,
    }),
    // Products
    getProducts: builder.query<Array<ProductEntity>, void>({
      query: () => '/products',
    }),
    getProductById: builder.query<ProductEntity, string>({
      query: (id: string) => `/products/${id}`,
    }),
    // Companies
    getCompanies: builder.query<Array<CompanyEntity>, void>({
      query: () => '/companies',
    }),
    getCompanyById: builder.query<CompanyEntity, string>({
      query: (id: string) => `/companies/${id}`,
    }),
    getCompanyAlignments: builder.query<Array<CompanySdgAlignment>, string>({
      query: (id: string) => `/companies/${id}/alignments`,
    }),
  }),
});

// export hooks
export const {
  useGetSdgsQuery,
  useGetSdgByIdQuery,
  useGetProductsQuery,
  useGetProductByIdQuery,
  useGetCompaniesQuery,
  useGetCompanyByIdQuery,
  useGetCompanyAlignmentsQuery,
} = api;
