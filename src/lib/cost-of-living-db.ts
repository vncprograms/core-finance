
export interface CostOfLivingData {
  city: string;
  state: string;
  stateCode: string;
  overallIndex: number;          // Composite index
  housingIndex: number;          // Rent/mortgage
  groceriesIndex: number;        // Food costs
  transportationIndex: number;   // Gas, transit, etc.
  healthcareIndex: number;       // Medical costs
  utilitiesIndex: number;        // Power, water, internet
  miscIndex: number;             // Entertainment, services
}

export const COST_OF_LIVING_DATA: CostOfLivingData[] = [
  { city: 'San Francisco', state: 'California', stateCode: 'CA', overallIndex: 186, housingIndex: 337, groceriesIndex: 116, transportationIndex: 139, healthcareIndex: 120, utilitiesIndex: 88, miscIndex: 124 },
  { city: 'New York', state: 'New York', stateCode: 'NY', overallIndex: 172, housingIndex: 294, groceriesIndex: 120, transportationIndex: 109, healthcareIndex: 110, utilitiesIndex: 134, miscIndex: 122 },
  { city: 'San Jose', state: 'California', stateCode: 'CA', overallIndex: 176, housingIndex: 324, groceriesIndex: 115, transportationIndex: 134, healthcareIndex: 118, utilitiesIndex: 87, miscIndex: 121 },
  { city: 'Oakland', state: 'California', stateCode: 'CA', overallIndex: 162, housingIndex: 279, groceriesIndex: 117, transportationIndex: 128, healthcareIndex: 115, utilitiesIndex: 92, miscIndex: 118 },
  { city: 'Boston', state: 'Massachusetts', stateCode: 'MA', overallIndex: 152, housingIndex: 233, groceriesIndex: 111, transportationIndex: 107, healthcareIndex: 114, utilitiesIndex: 128, miscIndex: 117 },
  { city: 'Washington DC', state: 'District of Columbia', stateCode: 'DC', overallIndex: 154, housingIndex: 242, groceriesIndex: 109, transportationIndex: 105, healthcareIndex: 98, utilitiesIndex: 92, miscIndex: 115 },
  { city: 'Seattle', state: 'Washington', stateCode: 'WA', overallIndex: 150, housingIndex: 237, groceriesIndex: 108, transportationIndex: 120, healthcareIndex: 112, utilitiesIndex: 91, miscIndex: 116 },
  { city: 'Los Angeles', state: 'California', stateCode: 'CA', overallIndex: 148, housingIndex: 231, groceriesIndex: 107, transportationIndex: 126, healthcareIndex: 96, utilitiesIndex: 95, miscIndex: 113 },
  { city: 'San Diego', state: 'California', stateCode: 'CA', overallIndex: 146, housingIndex: 228, groceriesIndex: 109, transportationIndex: 118, healthcareIndex: 110, utilitiesIndex: 101, miscIndex: 112 },
  { city: 'Honolulu', state: 'Hawaii', stateCode: 'HI', overallIndex: 184, housingIndex: 302, groceriesIndex: 167, transportationIndex: 129, healthcareIndex: 111, utilitiesIndex: 178, miscIndex: 127 },
  
  { city: 'Portland', state: 'Oregon', stateCode: 'OR', overallIndex: 136, housingIndex: 194, groceriesIndex: 107, transportationIndex: 115, healthcareIndex: 108, utilitiesIndex: 89, miscIndex: 111 },
  { city: 'Denver', state: 'Colorado', stateCode: 'CO', overallIndex: 135, housingIndex: 187, groceriesIndex: 104, transportationIndex: 103, healthcareIndex: 97, utilitiesIndex: 93, miscIndex: 109 },
  { city: 'Miami', state: 'Florida', stateCode: 'FL', overallIndex: 127, housingIndex: 164, groceriesIndex: 110, transportationIndex: 106, healthcareIndex: 97, utilitiesIndex: 101, miscIndex: 108 },
  { city: 'Chicago', state: 'Illinois', stateCode: 'IL', overallIndex: 126, housingIndex: 156, groceriesIndex: 104, transportationIndex: 111, healthcareIndex: 103, utilitiesIndex: 97, miscIndex: 107 },
  { city: 'Philadelphia', state: 'Pennsylvania', stateCode: 'PA', overallIndex: 122, housingIndex: 141, groceriesIndex: 110, transportationIndex: 108, healthcareIndex: 105, utilitiesIndex: 115, miscIndex: 106 },
  { city: 'Austin', state: 'Texas', stateCode: 'TX', overallIndex: 119, housingIndex: 142, groceriesIndex: 96, transportationIndex: 101, healthcareIndex: 92, utilitiesIndex: 95, miscIndex: 105 },
  { city: 'Minneapolis', state: 'Minnesota', stateCode: 'MN', overallIndex: 118, housingIndex: 128, groceriesIndex: 103, transportationIndex: 101, healthcareIndex: 110, utilitiesIndex: 94, miscIndex: 104 },
  { city: 'Baltimore', state: 'Maryland', stateCode: 'MD', overallIndex: 117, housingIndex: 126, groceriesIndex: 108, transportationIndex: 105, healthcareIndex: 101, utilitiesIndex: 112, miscIndex: 103 },
  
  { city: 'Phoenix', state: 'Arizona', stateCode: 'AZ', overallIndex: 108, housingIndex: 118, groceriesIndex: 98, transportationIndex: 105, healthcareIndex: 96, utilitiesIndex: 101, miscIndex: 101 },
  { city: 'Houston', state: 'Texas', stateCode: 'TX', overallIndex: 95, housingIndex: 92, groceriesIndex: 91, transportationIndex: 99, healthcareIndex: 90, utilitiesIndex: 97, miscIndex: 97 },
  { city: 'Dallas', state: 'Texas', stateCode: 'TX', overallIndex: 102, housingIndex: 107, groceriesIndex: 95, transportationIndex: 101, healthcareIndex: 94, utilitiesIndex: 99, miscIndex: 99 },
  { city: 'Atlanta', state: 'Georgia', stateCode: 'GA', overallIndex: 105, housingIndex: 113, groceriesIndex: 96, transportationIndex: 103, healthcareIndex: 98, utilitiesIndex: 98, miscIndex: 100 },
  { city: 'Charlotte', state: 'North Carolina', stateCode: 'NC', overallIndex: 101, housingIndex: 108, groceriesIndex: 96, transportationIndex: 98, healthcareIndex: 99, utilitiesIndex: 96, miscIndex: 98 },
  { city: 'Nashville', state: 'Tennessee', stateCode: 'TN', overallIndex: 103, housingIndex: 114, groceriesIndex: 94, transportationIndex: 97, healthcareIndex: 93, utilitiesIndex: 93, miscIndex: 99 },
  { city: 'Las Vegas', state: 'Nevada', stateCode: 'NV', overallIndex: 111, housingIndex: 126, groceriesIndex: 105, transportationIndex: 108, healthcareIndex: 99, utilitiesIndex: 95, miscIndex: 103 },
  { city: 'Orlando', state: 'Florida', stateCode: 'FL', overallIndex: 103, housingIndex: 115, groceriesIndex: 102, transportationIndex: 102, healthcareIndex: 95, utilitiesIndex: 98, miscIndex: 100 },
  { city: 'Tampa', state: 'Florida', stateCode: 'FL', overallIndex: 99, housingIndex: 103, groceriesIndex: 100, transportationIndex: 101, healthcareIndex: 93, utilitiesIndex: 97, miscIndex: 97 },
  { city: 'Indianapolis', state: 'Indiana', stateCode: 'IN', overallIndex: 93, housingIndex: 86, groceriesIndex: 94, transportationIndex: 98, healthcareIndex: 99, utilitiesIndex: 98, miscIndex: 95 },
  { city: 'Columbus', state: 'Ohio', stateCode: 'OH', overallIndex: 94, housingIndex: 88, groceriesIndex: 96, transportationIndex: 99, healthcareIndex: 102, utilitiesIndex: 96, miscIndex: 96 },
  
  { city: 'San Antonio', state: 'Texas', stateCode: 'TX', overallIndex: 89, housingIndex: 82, groceriesIndex: 90, transportationIndex: 95, healthcareIndex: 88, utilitiesIndex: 94, miscIndex: 92 },
  { city: 'Oklahoma City', state: 'Oklahoma', stateCode: 'OK', overallIndex: 84, housingIndex: 72, groceriesIndex: 89, transportationIndex: 94, healthcareIndex: 92, utilitiesIndex: 91, miscIndex: 90 },
  { city: 'Memphis', state: 'Tennessee', stateCode: 'TN', overallIndex: 82, housingIndex: 71, groceriesIndex: 88, transportationIndex: 93, healthcareIndex: 91, utilitiesIndex: 89, miscIndex: 88 },
  { city: 'Louisville', state: 'Kentucky', stateCode: 'KY', overallIndex: 87, housingIndex: 79, groceriesIndex: 91, transportationIndex: 95, healthcareIndex: 94, utilitiesIndex: 92, miscIndex: 91 },
  { city: 'Birmingham', state: 'Alabama', stateCode: 'AL', overallIndex: 83, housingIndex: 73, groceriesIndex: 90, transportationIndex: 93, healthcareIndex: 90, utilitiesIndex: 95, miscIndex: 89 },
  { city: 'Tulsa', state: 'Oklahoma', stateCode: 'OK', overallIndex: 81, housingIndex: 68, groceriesIndex: 87, transportationIndex: 92, healthcareIndex: 89, utilitiesIndex: 90, miscIndex: 87 },
  { city: 'El Paso', state: 'Texas', stateCode: 'TX', overallIndex: 80, housingIndex: 71, groceriesIndex: 88, transportationIndex: 91, healthcareIndex: 87, utilitiesIndex: 93, miscIndex: 86 },
  { city: 'Wichita', state: 'Kansas', stateCode: 'KS', overallIndex: 82, housingIndex: 70, groceriesIndex: 89, transportationIndex: 92, healthcareIndex: 95, utilitiesIndex: 91, miscIndex: 88 },
];

export function getCostOfLiving(city: string, state: string): CostOfLivingData | undefined {
  return COST_OF_LIVING_DATA.find(c => 
    c.city.toLowerCase() === city.toLowerCase() && 
    (c.state.toLowerCase() === state.toLowerCase() || c.stateCode.toLowerCase() === state.toLowerCase())
  );
}

export function getStateCostOfLiving(state: string): CostOfLivingData[] {
  return COST_OF_LIVING_DATA.filter(c => 
    c.state.toLowerCase() === state.toLowerCase() || 
    c.stateCode.toLowerCase() === state.toLowerCase()
  );
}

export function getMostAffordableCities(limit: number = 10): CostOfLivingData[] {
  return COST_OF_LIVING_DATA
    .sort((a, b) => a.overallIndex - b.overallIndex)
    .slice(0, limit);
}

export function getMostExpensiveCities(limit: number = 10): CostOfLivingData[] {
  return COST_OF_LIVING_DATA
    .sort((a, b) => b.overallIndex - a.overallIndex)
    .slice(0, limit);
}

export function adjustBudgetForCostOfLiving(
  nationalBudget: number, 
  category: 'housing' | 'groceries' | 'transportation' | 'healthcare' | 'utilities' | 'misc',
  cityData: CostOfLivingData
): number {
  const indexMap = {
    housing: cityData.housingIndex,
    groceries: cityData.groceriesIndex,
    transportation: cityData.transportationIndex,
    healthcare: cityData.healthcareIndex,
    utilities: cityData.utilitiesIndex,
    misc: cityData.miscIndex
  };

  const index = indexMap[category];
  return (nationalBudget * index) / 100;
}

