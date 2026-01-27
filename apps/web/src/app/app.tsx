import { useState } from 'react';
import { CompanyList } from './company-list';
import CompanyAlignment from './company-alignment';

export function App() {
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(
    null,
  );

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      <div className="w-full px-4 py-6 lg:max-w-5xl lg:mx-auto">
        <div className="flex h-full flex-col gap-4">
          {selectedCompanyId ? (
            <CompanyAlignment
              companyId={selectedCompanyId}
              onClose={() => setSelectedCompanyId(null)}
            />
          ) : (
            <CompanyList onSelectCompany={setSelectedCompanyId} />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
