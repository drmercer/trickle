import { Alerts } from "../../src/components/Alerts";
import { useAlerts } from "../../src/hooks/alerts"
import { useCurrentSite, useDataStore } from "../../src/hooks/webext";
import { addSite } from "../../src/webext/calls";

export default function WebextPopupPage() {
  const [store] = useDataStore();
  const currentSite = useCurrentSite();
  const [alerts, showAlert] = useAlerts();

  async function testAction() {
    if (!currentSite) {
      return;
    }
    try {
      await addSite(currentSite);
      showAlert('Success! Added ' + currentSite, 'success');
    } catch (err) {
      showAlert(String(err), 'error');
    }
  }

  return <div>
    <h1>
      Webext popup
    </h1>
    {currentSite ? <button onClick={testAction}>Do the thing!</button>
      : currentSite === null ? <p>No current site</p>
        : <p>Loading...</p>}
    {store ? <pre>{JSON.stringify(store, null, 2)}</pre> : <p>Loading store...</p>}
    <Alerts alerts={alerts} />
  </div>
}
