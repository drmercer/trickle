import { useState } from 'react';
import { useFileSystem } from './useFileSystem';
import { formatMarkdown, parseMarkdownTasks } from './parser';
import { useFileText } from './useFileText';
import { useExportFile } from './useExportFile';

export default function App() {
  const {
    fileInfo,
    hasPermission,
    loading,
    requestPermission,
    createOpfsFile,
    chooseWebFsFile,
    importFile,
    saveOpfsToWebFs,
    closeFile,
    openFile,
    recentFiles,
  } = useFileSystem();

  const { exportFile } = useExportFile(fileInfo?.handle);

  const { text, error, writeText } = useFileText({
    handle: fileInfo?.handle,
    enable: hasPermission,
    formatter: formatMarkdown,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!fileInfo) {
    return (
      <>
        <header>
          <h1>Trickle v2</h1>
        </header>
        <main>
          {recentFiles.length > 0 && (
            <section className="t-card" aria-label="Recent Files">
              <menu>
                {recentFiles.map((file) => (
                  <li key={file.handle.name}>
                    <button onClick={() => openFile(file)}>
                      {file.handle.name}
                    </button>
                  </li>
                ))}
              </menu>
            </section>
          )}
          <section
            className="t-card"
            aria-label="Welcome to Trickle v2"
            style={{ maxWidth: '600px', margin: '0 auto' }}
          >
            <p>Choose how you want to store your tasks.</p>
            <menu>
              <li>
                <button onClick={createOpfsFile}>Create new tasks file</button>
              </li>
              <li>
                <button
                  onClick={
                    'showOpenFilePicker' in window
                      ? chooseWebFsFile
                      : importFile
                  }
                >
                  {'showOpenFilePicker' in window
                    ? 'Open local markdown file'
                    : 'Import local markdown file'}
                </button>
              </li>
            </menu>
          </section>
        </main>
        <footer />
      </>
    );
  }

  if (!hasPermission) {
    return (
      <>
        <header>
          <h1>Permission Required</h1>
        </header>
        <main>
          <section className="t-card" aria-label="Access Required">
            <p>
              Trickle needs permission to read and write to your file:{' '}
              <strong>{fileInfo.handle.name}</strong>
            </p>
            <menu>
              <li>
                <button onClick={requestPermission}>Grant Permission</button>
              </li>
              <li>
                <button onClick={closeFile}>Choose a different file</button>
              </li>
            </menu>
          </section>
        </main>
        <footer />
      </>
    );
  }

  const tasks = parseMarkdownTasks(text || '');
  const firstIncomplete = tasks.find((t) => !t.completed);

  return (
    <>
      <header>
        <h1>Trickle v2</h1>
        <button popoverTarget="main-menu">Menu</button>
        <div id="main-menu" popover="auto" className="t-card">
          <menu>
            <li>
              <button
                onClick={async () => {
                  document.getElementById('main-menu')?.hidePopover();
                  setEditContent(text || '');
                  setIsEditing(true);
                }}
              >
                Edit raw file
              </button>
            </li>
            {fileInfo.source === 'opfs' && (
              <li>
                <button
                  onClick={() => {
                    document.getElementById('main-menu')?.hidePopover();
                    if ('showSaveFilePicker' in window) {
                      saveOpfsToWebFs();
                    } else {
                      exportFile();
                    }
                  }}
                >
                  {'showSaveFilePicker' in window ? 'Save As' : 'Export'}
                </button>
              </li>
            )}
            <li>
              <button
                onClick={() => {
                  document.getElementById('main-menu')?.hidePopover();
                  closeFile();
                }}
              >
                Close
              </button>
            </li>
          </menu>
        </div>
      </header>
      <main>
        {error && (
          <div className="t-card" style={{ color: 'red' }}>
            {error}
          </div>
        )}

        {isEditing ? (
          <section className="t-card" aria-label="Edit raw file">
            <textarea
              value={editContent}
              onInput={(e) => setEditContent(e.currentTarget.value)}
              style={{
                width: '100%',
                minHeight: '300px',
                marginBottom: '10px',
              }}
            />
            <menu>
              <li>
                <button
                  onClick={async () => {
                    await writeText(editContent);
                    setIsEditing(false);
                  }}
                >
                  Save
                </button>
              </li>
              <li>
                <button onClick={() => setIsEditing(false)}>Cancel</button>
              </li>
            </menu>
          </section>
        ) : firstIncomplete ? (
          <section className="t-card" aria-label="Current Task">
            <h2>{firstIncomplete.text}</h2>
          </section>
        ) : (
          <section className="t-card">
            <p>All tasks completed! 🎉</p>
          </section>
        )}

        {fileInfo.source === 'opfs' && (
          <section>
            <p>Currently using a file stored in the browser.</p>
            {'showSaveFilePicker' in window && (
              <button onClick={saveOpfsToWebFs}>Save to computer</button>
            )}
          </section>
        )}
      </main>
      <footer />
    </>
  );
}
