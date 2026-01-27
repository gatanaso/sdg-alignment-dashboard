import {
  useGetCompanyAlignmentsQuery,
  useGetCompanyByIdQuery,
  useGetSdgsQuery,
} from '../store/api';

interface CompanyAlignmentProps {
  companyId: string;
  onClose: () => void;
}

export function CompanyAlignment({
  companyId,
  onClose,
}: CompanyAlignmentProps) {
  const {
    data: company,
    isFetching: isFetchingCompany,
    isError: isErrorCompany,
  } = useGetCompanyByIdQuery(companyId);

  const {
    data: companyAlignments,
    isFetching: isFetchingAlignments,
    isError: isErrorAlignments,
  } = useGetCompanyAlignmentsQuery(companyId);

  const { data: sdgs } = useGetSdgsQuery();

  if (isFetchingCompany || isFetchingAlignments) {
    return (
      <div className="flex h-screen w-full items-center justify-center text-lg">
        Loading company alignments...
      </div>
    );
  }

  if (isErrorCompany || isErrorAlignments) {
    return (
      <div className="flex h-screen w-full items-center justify-center text-lg">
        Error loading company alignments
      </div>
    );
  }

  const getSdgName = (sdgId: string) => {
    const sdg = sdgs?.find((s) => s.id === sdgId);
    return sdg ? sdg.name : sdgId;
  };

  const getAssessment = (score: number): string => {
    if (score > 0.5) {
      return '🟢 Strongly Contributing';
    } else if (score > 0) {
      return '🟡 Contributing';
    } else if (score > -0.5) {
      return '🟠 Harming';
    } else {
      return '🔴 Strongly Harming';
    }
  };

  return (
    <>
      <div className="flex justify-start">
        <button
          className="mb-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          onClick={onClose}
        >
          ← Back
        </button>
      </div>
      <h1 className="text-2xl mb-4">{company?.name}</h1>
      <table className="min-w-full border-collapse border border-gray-300">
        <thead>
          <tr>
            <th className="border border-gray-300 px-4 py-2">SDG</th>
            <th className="border border-gray-300 px-4 py-2">
              Positive Exposure
            </th>
            <th className="border border-gray-300 px-4 py-2">
              Negative Exposure
            </th>
            <th className="border border-gray-300 px-4 py-2">Score</th>
          </tr>
        </thead>
        <tbody>
          {companyAlignments?.map((alignment) => (
            <tr key={alignment.sdgId}>
              <td className="border border-gray-300 px-4 py-2">
                {getSdgName(alignment.sdgId)}
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {(alignment.positiveExposure * 100).toFixed(2)}%
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {(alignment.negativeExposure * 100).toFixed(2)}%
              </td>
              <td className="border border-gray-300 px-4 py-2">
                {getAssessment(alignment.score)} ({alignment.score.toFixed(2)})
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default CompanyAlignment;
