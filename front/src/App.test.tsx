import { render, screen } from "@testing-library/react";
import App from "./App";

// Smoke test: proves the test stack (Vitest + Testing Library + jsdom) works
// end to end and that App renders. Replace/extend as real UI lands.
describe("App", () => {
  it("renders the dashboard heading", () => {
    render(<App />);
    expect(
      screen.getByRole("heading", { name: /stormai/i }),
    ).toBeInTheDocument();
  });
});
