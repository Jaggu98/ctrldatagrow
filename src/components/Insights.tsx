import React, { useState } from 'react';
import { ARTICLES_DATA, Article } from '../data/mockData';
import { pressable } from '../lib/pressable';
import { useDialog } from '../lib/useDialog';
import { ArrowRight, Clock, X } from 'lucide-react';

export const Insights: React.FC = () => {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const dialog = useDialog(selectedArticle !== null, () => setSelectedArticle(null), selectedArticle?.title ?? 'Article');

  return (
    <section id="insights" className="bg-[#E5F2F2] py-16 md:py-24 border-b border-[#C6E0E2]">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-[#027B6F] uppercase">
              Resources & Articles
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#021D41] tracking-tight mt-1">
              Insights for colleges and students
            </h2>
            <p className="text-sm sm:text-base text-[#1E3E66] mt-1 max-w-xl">
              Practical guides, playbooks, and tech trends curated for academic deans, placement officers, and student leaders.
            </p>
          </div>

          <a
            href="#insights"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#027B6F] hover:text-[#026258] transition-colors"
          >
            <span>Explore all articles</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* 3 Editorial Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ARTICLES_DATA.map((article) => (
            <div
              key={article.id}
              {...pressable(() => setSelectedArticle(article), `Read ${article.title}`)}
              className="bg-white rounded-2xl overflow-hidden border border-[#A8D3D4] shadow-sm hover:shadow-md hover:border-[#027B6F] transition-all duration-200 flex flex-col justify-between cursor-pointer group"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-[#021D41]/90 backdrop-blur-sm text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {article.category}
                </span>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-[#021D41] group-hover:text-[#027B6F] transition-colors line-clamp-2 leading-snug mb-2">
                    {article.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1E3E66] line-clamp-3 leading-relaxed mb-4">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5F2F2] flex items-center justify-between text-xs text-slate-500 font-medium">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#027B6F]" />
                    <span>{article.readTime}</span>
                  </div>
                  <span className="text-[#027B6F] font-bold group-hover:translate-x-0.5 transition-transform flex items-center gap-1">
                    Read article <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div {...dialog} className="bg-white rounded-2xl max-w-2xl w-full outline-none p-6 sm:p-8 shadow-2xl border border-[#C6E0E2] max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5F2F2]">
              <span className="text-xs font-bold text-[#027B6F] uppercase tracking-wider">
                {selectedArticle.category} • {selectedArticle.date}
              </span>
              <button
                onClick={() => setSelectedArticle(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
                aria-label="Close article"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4">
              <img
                src={selectedArticle.image}
                alt={selectedArticle.title}
                className="w-full h-56 object-cover rounded-xl mb-4"
              />
              <h2 className="text-2xl font-extrabold text-[#021D41] mb-3">
                {selectedArticle.title}
              </h2>
              <p className="text-sm text-[#1E3E66] leading-relaxed mb-4 font-medium">
                {selectedArticle.excerpt}
              </p>
              <div className="prose prose-sm text-[#1E3E66] space-y-3 border-t border-[#E5F2F2] pt-4">
                <p>
                  As technical faculties prepare students for placement seasons, exposing students early to real-world code architectures and engineering design docs bridges the gap that standard curricula face.
                </p>
                <p>
                  Ctrl + Data + Grow collaborates directly with academic chapters, IEEE/ACM student bodies, and placement cells to organize curriculum-aligned sessions with certified industry practitioners.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[#E5F2F2] flex justify-end">
              <button
                onClick={() => setSelectedArticle(null)}
                className="bg-[#027B6F] hover:bg-[#026258] text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-sm"
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
