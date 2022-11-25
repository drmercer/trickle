import { Alerts } from "../../src/components/Alerts";
import { useAlerts } from "../../src/hooks/alerts"
import { addSite } from "../../src/webext/calls";

export default function WebextPopupPage() {
  const [alerts, showAlert] = useAlerts();

  async function testAction() {
    try {
      const added = await addSite(
        'https://danmercer.net', // test origin,
      );
      showAlert('Success! Result: ' + added, 'success');
    } catch (err) {
      showAlert('Error: ' + err, 'error');
    }
  }

  return <div>
    <button onClick={testAction}>Do the thing!</button>
    <Alerts alerts={alerts} />
  </div>
}
