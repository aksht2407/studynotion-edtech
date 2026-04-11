import axios from "axios"

export const axiosInstance = axios.create({});

export const apiConnector = (method, url, bodyData, headers, params) => {
    console.log(`API Request: ${method} ${url}`, { bodyData, headers, params });
    
    // Debug headers specifically
    console.log("API Connector - Raw headers object:", headers);
    if (headers && headers.Authorization) {
      console.log("API Connector - Authorization header exists: YES");
      console.log("API Connector - Authorization header:", headers.Authorization);
      console.log("API Connector - Token from header:", headers.Authorization.replace("Bearer ", "").substring(0, 20) + "...");
    } else {
      console.log("API Connector - Authorization header exists: NO");
    }
    
    const requestConfig = {
        method:`${method}`,
        url:`${url}`,
        data: bodyData ? bodyData : null,
        headers: headers ? headers : null,
        params: params ? params : null,
    };
    
    console.log("API Connector - Final request config:", requestConfig);
    
    return axiosInstance(requestConfig).then(response => {
        console.log(`API Response: ${url}`, response);
        console.log("API Response status:", response.status);
        console.log("API Response headers:", response.headers);
        return response;
    }).catch(error => {
        console.error(`API Error: ${url}`, error);
        console.error("API Error status:", error.response?.status);
        console.error("API Error data:", error.response?.data);
        console.error("API Error config:", error.config);
        throw error;
    });
}