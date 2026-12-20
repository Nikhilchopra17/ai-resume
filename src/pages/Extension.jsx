import { Link } from 'react-router-dom'

const DOWNLOAD_URL = '/tailorsume-extension.zip'

const USE_CASES = [
  'Scan job descriptions directly on LinkedIn, Naukri, and Indeed without switching tabs.',
  'Open a split-view alongside any job posting to check how well your resume lines up with the requirements.',
  'Save job details into your applications tracker faster instead of copy-pasting manually.',
]

const INSTALL_STEPS = [
  'Download the extension zip file using the button above and extract the folder.',
  'Open chrome://extensions in Chrome, Edge, or Brave.',
  'Turn on Developer mode using the toggle in the top-right corner.',
  'Click Load unpacked and select the extracted extension folder.',
  'Pin the extension to your toolbar, then open any job listing on LinkedIn, Naukri, or Indeed.',
]

function Extension() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="font-serif text-2xl text-ink mb-1">Browser extension</h1>
        <p className="text-warmgray text-sm">
          Scan job descriptions and compare them against your resume right from the job board.
        </p>
        <p className="text-xs text-warmgray italic mt-2">
          Note: This extension is still a work in progress — expect occasional rough edges while features are being polished.
        </p>
      </div>

      <div className="bg-card border border-border p-6 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="font-serif text-lg text-ink">Download for Chrome </h2>
          <p className="text-warmgray text-sm mt-1">
            Unpacked build for local installation on Chrome, Edge, or Brave.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <a
            href={DOWNLOAD_URL}
            download
            data-tour="download-extension"
            className="text-sm px-5 py-2 border border-accent text-accent hover:bg-accent hover:text-paper transition-colors text-center"
          >
            Download extension (.zip)
          </a>
          <Link
            to="/extension/connect"
            target="_blank"
            rel="noopener noreferrer"
            data-tour="connect-extension"
            className="text-sm px-5 py-2 border border-border text-warmgray hover:border-ink hover:text-ink transition-colors text-center"
          >
            Connect extension
          </Link>
        </div>
      </div>

      <div className="bg-card border border-border p-6 mb-4">
        <h2 className="font-serif text-lg text-ink mb-3">What it does</h2>
        <ul className="space-y-2 text-sm text-ink list-disc pl-5">
          {USE_CASES.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="bg-card border border-border p-6">
        <h2 className="font-serif text-lg text-ink mb-3">How to install</h2>
        <ol className="space-y-2.5 text-sm text-ink list-decimal pl-5">
          {INSTALL_STEPS.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </div>
    </div>
  )
}

export default Extension