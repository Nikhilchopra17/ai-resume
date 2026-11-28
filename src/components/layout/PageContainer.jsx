function PageContainer({ children }) {
  return (
    <main className="flex-1 p-4 md:p-6 bg-paper min-h-full">
      <div className="page-fade">{children}</div>
    </main>
  )
}

export default PageContainer