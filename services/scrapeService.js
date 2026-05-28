const axios = require('axios');
const cheerio = require('cheerio');
const { chromium } = require('playwright');

/**
 * Clean up text content by removing excessive whitespace, script tags, style tags, etc.
 * @param {string} text 
 * @returns {string}
 */
const cleanText = (text) => {
  if (!text) return '';
  return text
    .replace(/[\t\r\n]+/g, ' ') // Replace newlines/tabs with space
    .replace(/\s{2,}/g, ' ')    // Collapse multiple spaces
    .trim();
};

/**
 * Extract meaningful text using Cheerio
 * @param {string} html 
 * @returns {string}
 */
const extractTextWithCheerio = (html) => {
  const $ = cheerio.load(html);
  
  // Remove non-content elements
  $('script, style, noscript, iframe, svg, nav, footer, header, link').remove();
  
  // Extract text from body
  const bodyText = cleanText($('body').text());
  const titleText = cleanText($('title').text());
  const metaDescription = cleanText($('meta[name="description"]').attr('content') || '');
  
  return `Title: ${titleText}\nDescription: ${metaDescription}\nContent: ${bodyText}`;
};

/**
 * Scrape website content with Axios and Cheerio.
 * Fallback to Playwright if Axios fails or returns sparse JS-rendered content.
 * @param {string} url 
 * @returns {Promise<string>}
 */
const scrape = async (url) => {
  console.log(`[SCRAPER] Initiating scrape for: ${url}`);
  let scrapedText = '';
  let cheerioSuccess = false;

  // 1. Primary Attempt: Axios + Cheerio
  try {
    console.log('[SCRAPER] Attempting extraction with Axios + Cheerio...');
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5'
      },
      timeout: 10000
    });

    if (response.status === 200 && response.data) {
      scrapedText = extractTextWithCheerio(response.data);
      // If we got significant content (e.g. > 300 characters), consider it a success
      if (scrapedText.length > 300) {
        console.log(`[SCRAPER] Axios + Cheerio succeeded. Extracted ${scrapedText.length} chars.`);
        cheerioSuccess = true;
      } else {
        console.log('[SCRAPER] Axios + Cheerio returned sparse content. Page might be JS-rendered.');
      }
    }
  } catch (error) {
    console.log(`[SCRAPER] Axios + Cheerio failed or timed out: ${error.message}`);
  }

  // 2. Fallback Attempt: Playwright
  if (!cheerioSuccess) {
    console.log('[SCRAPER] Falling back to Playwright headless browser...');
    let browser;
    try {
      browser = await chromium.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });

      const context = await browser.newContext({
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36'
      });

      const page = await context.newPage();
      
      // Set reasonable timeout
      page.setDefaultNavigationTimeout(30000);
      
      console.log(`[SCRAPER] Navigating to ${url}...`);
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      
      // Wait dynamic load buffering
      await page.waitForTimeout(3000);
      
      // Retrieve text
      const title = await page.title();
      const bodyText = await page.evaluate(() => document.body.innerText);
      
      scrapedText = `Title: ${title}\nContent: ${cleanText(bodyText)}`;
      console.log(`[SCRAPER] Playwright fallback succeeded. Extracted ${scrapedText.length} chars.`);
      
    } catch (pwError) {
      console.error(`[SCRAPER] Playwright extraction failed: ${pwError.message}`);
      throw new Error(`Failed to scrape website content: ${pwError.message}`);
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }

  if (!scrapedText || scrapedText.trim().length === 0) {
    throw new Error('Scraped content is empty.');
  }

  return scrapedText;
};

module.exports = {
  scrape
};
