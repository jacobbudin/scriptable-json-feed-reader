const feedUrl = "https://soft-haze-aaca.self-b3f.workers.dev/";

const formatRelative = (date, referenceDate) => {
  const formatter = new RelativeDateTimeFormatter(date, referenceDate);
  formatter.locale = "en";

  let relative = formatter.string(date, referenceDate).toLowerCase();

  if (relative == "now") {
    return "Just now";
  }

  if (relative.startsWith("in ")) {
    relative = relative.substr(3);
  }

  return `${relative} ago`;
}

const fetchJSON = async (url) => {
  const request = new Request(url);
  return await request.loadJSON();
}

const fetchImage = async (url) => {
  const request = new Request(url);
  return await request.loadImage();
}

const render = (feed, icon) => {
  const widget = new ListWidget();
  widget.backgroundColor = new Color("#4f6b23");
  widget.spacing = 5;

  // Add title with icon
  const titleStack = widget.addStack();
  titleStack.layoutHorizontally();
  titleStack.centerAlignContent();
  titleStack.spacing = 5;

  if (icon) {
    const image = titleStack.addImage(icon);
    image.imageSize = new Size(12, 12);
  }

  const title = titleStack.addText((feed.title || "Untitled").toLocaleUpperCase());
  title.textColor = Color.white();
  title.font = Font.boldSystemFont(12);

  // Add first feed item content and its timestamp
  if (Array.isArray(feed.items) && feed.items.length > 0) {
    const firstItem = feed.items[0]

    if (firstItem.title) {
      const title = widget.addText(firstItem.title);
      title.textColor = Color.white();
      title.font = Font.boldSystemFont(14);
    }

    if (firstItem.content_text) {
      const content = widget.addText(firstItem.content_text);
      content.textColor = Color.white();
      content.font = Font.systemFont(14);
    }

    if (firstItem.date_published) {
      const published = widget.addText(formatRelative(new Date(), new Date(firstItem.date_published)));
      published.textColor = new Color("#FFF", .5);
      published.font = Font.systemFont(12);
    }
  }

  return widget;
}

const feed = await fetchJSON(feedUrl);
const icon = feed.icon && await fetchImage(feed.icon);
const widget = render(feed, icon);

Script.setWidget(widget);
Script.complete();
