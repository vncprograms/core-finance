"use client";
import React from "react";
import { DollarSign, TrendingUp, TrendingDown, AlertCircle, CheckCircle, Lightbulb } from "lucide-react";

interface MessageFormatterProps {
  content: string;
}

export function MessageFormatter({ content }: MessageFormatterProps) {
  const formatMessage = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactElement[] = [];
    
    let currentSection: string[] = [];
    let inList = false;
    let listItems: string[] = [];
    
    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      if (trimmed.startsWith('###')) {
        if (currentSection.length > 0) {
          elements.push(
            <p key={`para-${index}`} className="mb-3 text-gray-200 leading-relaxed">
              {formatInlineText(currentSection.join(' '))}
            </p>
          );
          currentSection = [];
        }
        const headerText = trimmed.replace(/^###+\s*/, '');
        elements.push(
          <h3 key={`header-${index}`} className="text-lg font-semibold text-white mb-2 mt-4 first:mt-0 flex items-center gap-2">
            {headerText.includes('Insights') && <TrendingUp className="w-5 h-5 text-purple-400" />}
            {headerText.includes('Recommendations') && <Lightbulb className="w-5 h-5 text-yellow-400" />}
            {headerText.includes('Observations') && <AlertCircle className="w-5 h-5 text-blue-400" />}
            {formatInlineText(headerText)}
          </h3>
        );
        return;
      }
      
      if (trimmed.startsWith('-') || trimmed.startsWith('•')) {
        if (!inList && currentSection.length > 0) {
          elements.push(
            <p key={`para-${index}`} className="mb-3 text-gray-200 leading-relaxed">
              {formatInlineText(currentSection.join(' '))}
            </p>
          );
          currentSection = [];
        }
        inList = true;
        const itemText = trimmed.replace(/^[-•]\s*/, '');
        listItems.push(itemText);
        return;
      }
      
      if (inList && trimmed === '') {
        if (listItems.length > 0) {
          elements.push(
            <ul key={`list-${index}`} className="mb-4 space-y-2 ml-4">
              {listItems.map((item, itemIndex) => (
                <li key={itemIndex} className="flex items-start gap-2 text-gray-200">
                  <span className="text-blue-400 mt-1.5">•</span>
                  <span className="flex-1">{formatInlineText(item)}</span>
                </li>
              ))}
            </ul>
          );
          listItems = [];
        }
        inList = false;
        return;
      }
      
      if (trimmed !== '') {
        if (inList) {
          if (listItems.length > 0) {
            elements.push(
              <ul key={`list-${index}`} className="mb-4 space-y-2 ml-4">
                {listItems.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex items-start gap-2 text-gray-200">
                    <span className="text-blue-400 mt-1.5">•</span>
                    <span className="flex-1">{formatInlineText(item)}</span>
                  </li>
                ))}
              </ul>
            );
            listItems = [];
          }
          inList = false;
        }
        currentSection.push(trimmed);
      } else if (currentSection.length > 0) {
        elements.push(
          <p key={`para-${index}`} className="mb-3 text-gray-200 leading-relaxed">
            {formatInlineText(currentSection.join(' '))}
          </p>
        );
        currentSection = [];
      }
    });
    
    if (listItems.length > 0) {
      elements.push(
        <ul key="list-final" className="mb-4 space-y-2 ml-4">
          {listItems.map((item, itemIndex) => (
            <li key={itemIndex} className="flex items-start gap-2 text-gray-200">
              <span className="text-blue-400 mt-1.5">•</span>
              <span className="flex-1">{formatInlineText(item)}</span>
            </li>
          ))}
        </ul>
      );
    }
    if (currentSection.length > 0) {
      elements.push(
        <p key="para-final" className="mb-3 text-gray-200 leading-relaxed last:mb-0">
          {formatInlineText(currentSection.join(' '))}
        </p>
      );
    }
    
    return elements.length > 0 ? elements : [<p key="default" className="text-gray-200">{text}</p>];
  };
  
  const formatInlineText = (text: string) => {
    const parts: (string | React.ReactElement)[] = [];
    let lastIndex = 0;
    
    const dollarRegex = /\$[\d,]+\.?\d*/g;
    let match;
    while ((match = dollarRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }
      parts.push(
        <span key={`dollar-${match.index}`} className="font-semibold text-green-400 inline-flex items-center gap-1">
          <DollarSign className="w-3 h-3" />
          {match[0].replace('$', '')}
        </span>
      );
      lastIndex = match.index + match[0].length;
    }
    
    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }
    
    const formattedParts = parts.map((part, index) => {
      if (typeof part === 'string') {
        const boldRegex = /\*\*(.+?)\*\*/g;
        const boldParts: (string | React.ReactElement)[] = [];
        let boldLastIndex = 0;
        let boldMatch;
        
        while ((boldMatch = boldRegex.exec(part)) !== null) {
          if (boldMatch.index > boldLastIndex) {
            boldParts.push(part.substring(boldLastIndex, boldMatch.index));
          }
          boldParts.push(
            <strong key={`bold-${index}-${boldMatch.index}`} className="text-white font-semibold">
              {boldMatch[1]}
            </strong>
          );
          boldLastIndex = boldMatch.index + boldMatch[0].length;
        }
        
        if (boldLastIndex < part.length) {
          boldParts.push(part.substring(boldLastIndex));
        }
        
        return boldParts.length > 1 ? <span key={`text-${index}`}>{boldParts}</span> : part;
      }
      return part;
    });
    
    return formattedParts.length > 0 ? <>{formattedParts}</> : text;
  };
  
  return <div className="message-content">{formatMessage(content)}</div>;
}

