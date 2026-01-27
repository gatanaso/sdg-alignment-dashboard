import { useGetCompaniesQuery } from '../store/api';

interface CompanyListProps {
  onSelectCompany: (companyId: string) => void;
}

export function CompanyList({ onSelectCompany }: CompanyListProps) {
  const { data: companies, isFetching, isError } = useGetCompaniesQuery();

  if (isFetching) {
    return (
      <div className="flex h-screen w-full items-center justify-center text-xl">
        Loading companies...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-screen w-full items-center justify-center text-xl">
        Error loading companies
      </div>
    );
  }

  return !isFetching ? (
    <>
      <h1 className="text-2xl mb-4">SDG Alignment Dashboard</h1>
      {companies?.map((company) => (
        <div
          key={company.id}
          className="flex items-center justify-between border rounded-lg p-4"
        >
          <div>
            <div className="text-xl">{company.name}</div>
            <div>{company.description}</div>
          </div>
          <button
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            onClick={() => onSelectCompany(company.id)}
          >
            Details
          </button>
        </div>
      ))}
    </>
  ) : null;
}

export default CompanyList;
