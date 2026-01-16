import React from 'react';
import Link from 'next/link';
import { Mail, MapPin, Github, Twitter, Linkedin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400 border-t border-slate-800">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-600 to-cyan-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">SF</span>
              </div>
              <span className="text-lg font-bold text-white">StoryForge</span>
            </div>
            <p className="text-sm text-slate-500">
              Discover amazing games and stories. Access exclusive content tailored to your interests.
            </p>
          </div>

          {/* Quick Menu */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Menu</h4>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/" className="hover:text-white transition">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/games" className="hover:text-white transition">
                  Games
                </Link>
              </li>
              <li>
                <Link href="/blog" className="hover:text-white transition">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/hub" className="hover:text-white transition">
                  SFW Hub
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>StoryForge HQ<br />Creative District</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 flex-shrink-0" />
                <a href="mailto:support@storyforge.com" className="hover:text-white transition">
                  support@storyforge.com
                </a>
              </div>
            </div>
          </div>

          {/* Socials */}
          <div>
            <h4 className="text-white font-semibold mb-4">Follow Us</h4>
            <div className="flex gap-4">
              <a href="#" className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-lg transition">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-lg transition">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="p-2 bg-slate-800 hover:bg-indigo-600 rounded-lg transition">
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-slate-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
            <p className="text-slate-500">
              © 2025 StoryForge. All rights reserved. • 
              <a href="#" className="hover:text-white transition ml-2">Privacy Policy</a> • 
              <a href="#" className="hover:text-white transition ml-2">Terms of Service</a>
            </p>
            <div className="flex items-center gap-2 text-slate-500">
              Made with passion for creators
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}