// Directly import the YAML file via Vite plugin
// The path is relative to this file: ../lib -> src -> client -> root -> Policy.yml
import policyData from '../../../Policy.yml';
// Policy.yml
export const fetchPolicy = async () => {
    // Return the build-time loaded data
    return policyData;
};



// export const getPolicy = () => {
//     console.log(policyData);
//     return policyData.default || {};
// };
export const getPolicy = () => policyData || {};
