import { Alerts } from "../../src/components/Alerts";
import { useAlerts } from "../../src/hooks/alerts"
import { useWebextReducer } from "../../src/hooks/webext";

export default function WebextPopupPage() {
  const [store, dispatch] = useWebextReducer();
  const currentSite = store?.currentSite;
  const [alerts, showAlert] = useAlerts();

  async function testAction() {
    if (!currentSite) {
      return;
    }
    try {
      await dispatch({
        action: 'AddSite',
        origin: currentSite,
      });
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
