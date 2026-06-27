import "dotenv/config";

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

/**
 * Checks if the system should run in mock mode (when credentials are missing or explicit mock is enabled).
 */
export function isMockMode(): boolean {
  const cid = process.env.NOMBA_CLIENT_ID;
  const secret = process.env.NOMBA_CLIENT_SECRET;
  const accId = process.env.NOMBA_ACCOUNT_ID;
  
  console.log("[Nomba Integration] Debugging isMockMode:", { 
    NOMBA_CLIENT_ID: cid, 
    NOMBA_CLIENT_SECRET: secret, 
    NOMBA_ACCOUNT_ID: accId 
  });
  
  return (
    !cid ||
    cid === "mock" ||
    cid === '"mock"' ||
    (typeof cid === "string" && cid.includes("mock")) ||
    !secret ||
    secret === "mock" ||
    secret === '"mock"' ||
    !accId ||
    accId === "mock" ||
    accId === '"mock"'
  );
}

/**
 * Returns the normalized base API URL without trailing slashes or version prefixes.
 */
function getBaseUrl(): string {
  let url = process.env.NOMBA_API_URL || "https://sandbox.api.nomba.com";
  url = url.replace(/\/v1\/?$/, "");
  url = url.replace(/\/+$/, "");
  return url;
}

/**
 * Obtains an OAuth2 access token from Nomba.
 * Handles in-memory caching and token expiration.
 */
export async function getNombaToken(): Promise<string> {
  if (isMockMode()) {
    return "mock-token";
  }

  const now = Date.now();
  if (cachedToken && tokenExpiry > now) {
    return cachedToken;
  }

  const clientId = process.env.NOMBA_CLIENT_ID;
  const clientSecret = process.env.NOMBA_CLIENT_SECRET;
  const accountId = process.env.NOMBA_ACCOUNT_ID;
  const baseUrl = getBaseUrl();

  console.log(`[Nomba Integration] Requesting access token from ${baseUrl}/v1/auth/token/issue...`);

  const response = await fetch(`${baseUrl}/v1/auth/token/issue`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "accountId": accountId!,
    },
    body: JSON.stringify({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[Nomba Integration] Token generation failed: ${response.statusText}`, errorText);
    throw new Error(`Failed to fetch Nomba token: ${response.statusText}. Details: ${errorText}`);
  }

  const result = await response.json();
  if (result.code !== "00") {
    console.error(`[Nomba Integration] Token generation API error: ${result.description}`);
    throw new Error(`Nomba API token issue error: ${result.description}`);
  }

  cachedToken = result.data.access_token;
  
  const expiresAtStr = result.data.expiresAt;
  if (expiresAtStr) {
    tokenExpiry = new Date(expiresAtStr).getTime() - 60000; // 1 min early
  } else {
    const expiresIn = result.data.expires_in || 3600;
    tokenExpiry = now + (expiresIn - 60) * 1000;
  }

  console.log("[Nomba Integration] Access token successfully cached.");
  return cachedToken!;
}

export interface VirtualAccountResponse {
  createdAt: string;
  accountHolderId: string;
  accountRef: string;
  bvn?: string;
  accountName: string;
  currency: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  callbackUrl?: string;
}

/**
 * Provisions a dynamic or static virtual account.
 */
export async function createNombaVirtualAccount(
  accountName: string,
  accountRef: string
): Promise<VirtualAccountResponse> {
  if (isMockMode()) {
    console.log(`[Nomba Integration] [MOCK MODE] Provisioning virtual account for ${accountName} (ref: ${accountRef})...`);
    // Generate a realistic mock account number
    const mockAccountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();
    return {
      createdAt: new Date().toISOString(),
      accountHolderId: `mock-holder-${accountRef}`,
      accountRef,
      accountName,
      currency: "NGN",
      bankName: "Nombank MFB",
      bankAccountNumber: mockAccountNumber,
      bankAccountName: `Nomba/${accountName}`,
    };
  }

  const token = await getNombaToken();
  const accountId = process.env.NOMBA_ACCOUNT_ID;
  const baseUrl = getBaseUrl();

  console.log(`[Nomba Integration] Provisioning virtual account for ${accountName} (ref: ${accountRef})...`);

  const response = await fetch(`${baseUrl}/v1/accounts/virtual`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
      "accountId": accountId!,
    },
    body: JSON.stringify({
      accountRef,
      accountName,
      currency: "NGN",
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error(`[Nomba Integration] Account provisioning failed: ${response.statusText}`, errorText);
    
    // Check if sandbox limit was hit and fallback to mock to unblock local testing
    try {
      const errorJson = JSON.parse(errorText);
      if (
        errorJson.description &&
        (errorJson.description.includes("Only 2 sandbox virtual accounts are allowed") ||
         errorJson.description.includes("limit") ||
         errorJson.description.includes("Limit"))
      ) {
        console.warn("[Nomba Integration] Sandbox limit reached. Falling back to mock virtual account details.");
        const mockAccountNumber = Math.floor(1000000000 + Math.random() * 9000000000).toString();
        return {
          createdAt: new Date().toISOString(),
          accountHolderId: `sandbox-fallback-${accountRef}`,
          accountRef,
          accountName,
          currency: "NGN",
          bankName: "Nombank MFB (Sandbox Fallback)",
          bankAccountNumber: mockAccountNumber,
          bankAccountName: `Nomba/${accountName}`,
        };
      }
    } catch (_) {
      // Ignore JSON parse errors
    }

    throw new Error(`Failed to create Nomba virtual account: ${response.statusText}. Details: ${errorText}`);
  }

  const result = await response.json();
  if (result.code !== "00") {
    console.error(`[Nomba Integration] API Error: ${result.description}`);
    throw new Error(`Nomba API returned error: ${result.description}`);
  }

  console.log(`[Nomba Integration] Provisioned successfully. Account Number: ${result.data.bankAccountNumber}`);
  return result.data;
}
