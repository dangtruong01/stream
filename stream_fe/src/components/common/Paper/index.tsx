interface IPaperProps {
  children: React.ReactNode;
}

export default function Paper({ children }: Readonly<IPaperProps>) {
  return <div className="p-5 bg-theme-d800rounded-xl">{children}</div>;
}
