// Addresses of the services under test, read only from the environment: a missing one stops the test with its name,
// so the package never quietly tests a default address.
function requiredUrl(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set: set it to the address of the service under test`);
  return value.replace(/\/+$/, "");
}

/** The frontend that serves the Items page. */
export const uiUrl = (): string => requiredUrl("SKYRAMP_TEST_SERVICE_URL_UI");

/** The backend items API, used to remove what a test created. */
export const apiUrl = (): string => requiredUrl("SKYRAMP_TEST_SERVICE_URL_API");
