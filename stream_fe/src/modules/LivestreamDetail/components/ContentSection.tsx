export const ContentSection: React.FC<{
  title: string;
  content: string;
  showReadMore?: boolean;
}> = ({ title, content, showReadMore = false }) => (
  <div className="bg-theme-d800 rounded-lg p-3">
    <h3 className="text-14 font-semibold mb-2 text-white">{title}</h3>
    <p className="text-text-a100 leading-relaxed mb-2 text-15">{content}</p>
    {showReadMore && (
      <button className="text-primary-a500 text-13 font-medium transition-colors">
        Read more
      </button>
    )}
  </div>
);
