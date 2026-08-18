export default function Template({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="descubre-page-enter">
      {children}
    </div>
  );
}
