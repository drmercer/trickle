import { Alerts } from "../../src/components/Alerts";
import { useAlerts } from "../../src/hooks/alerts"
import { useDataStore } from "../../src/hooks/webext";
import { addSite } from "../../src/webext/calls";

export default function WebextPopupPage() {
  const [store] = useDataStore();
  const [alerts, showAlert] = useAlerts();

  async function testAction() {
    try {
      await addSite(
        'https://danmercer.net', // test origin,
      );
      showAlert('Success!', 'success');
    } catch (err) {
      showAlert('Error: ' + err, 'error');
    }
  }

  return <div>
    <button onClick={testAction}>Do the thing!</button>
    {store ? <pre>{JSON.stringify(store, null, 2)}</pre> : <p>Loading store...</p>}
    <Alerts alerts={alerts} />
  </div>
}
