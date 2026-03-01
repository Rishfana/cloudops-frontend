import axios from "axios";

const instance = axios.create({
  baseURL: "http://localhost:5001/api", // Replace with your server URL
  timeout: 10000, // Optional timeout
});

export default instance;