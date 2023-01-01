// desktop: "9c:30:5b:49:f2:82 public"
// phone: "6c:97:6d:2f:27:7b public"

if (!Bangle.http) {
  console.log("Failure: Bangle.http is not defined");
} else {
  const http = Bangle.http.bind(Bangle);
  Bangle.http = (url, opts) => {
    const addr = NRF.getSecurityStatus().connected_addr || "";
    const mock_addr = Bangle.http.mock_addr;
    if (mock_addr && addr.includes(mock_addr)) {
      const res = Bangle.http.mocks[url] || "mocked";
      return Promise.resolve({ t: "http", resp: res, id: opts && opts.id || "mocked" });
    } else {
      return http(url, opts);
    }
  };
  Bangle.http.mocks = Object.create(null);
}

Bangle.http.mock_addr = "9c:30:5b:49:f2:82"; // desktop
Bangle.http.mocks["https://example.invalid"] = "Hello, world!";
