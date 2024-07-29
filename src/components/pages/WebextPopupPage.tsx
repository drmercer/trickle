import { useShowAlert } from '../providers/AlertsProvider';
import { Button } from '../ui/Button';
import { useWebextReducer } from '../../hooks/webext';

export default function WebextPopupPage() {
  const [store, dispatch] = useWebextReducer();
  const currentSite = store?.currentSite;
  // TODO(someday) fix this
  const showAlert = (...args: any[]) => window.alert(JSON.stringify(args)); // useShowAlert();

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

  return (
    <div>
      <h1>Webext popup</h1>
      {currentSite ? (
        <Button onClick={testAction}>Do the thing!</Button>
      ) : currentSite === null ? (
        <p>No current site</p>
      ) : (
        <p>Loading...</p>
      )}
      {store ? (
        <pre>{JSON.stringify(store, null, 2)}</pre>
      ) : (
        <p>Loading store...</p>
      )}
    </div>
  );
}
