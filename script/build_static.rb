# frozen_string_literal: true

require "fileutils"

dist_dir = Rails.root.join("dist")
public_assets = Rails.root.join("public", "assets")

unless public_assets.directory?
  abort "Missing public/assets directory. Run `rails assets:precompile` first."
end

FileUtils.rm_rf(dist_dir)
FileUtils.mkdir_p(dist_dir)
FileUtils.cp_r(public_assets, dist_dir.join("assets"))

%w[favicon.ico robots.txt apple-touch-icon.png apple-touch-icon-precomposed.png].each do |file|
  src = Rails.root.join("public", file)
  FileUtils.cp(src, dist_dir.join(file)) if src.file?
end

prefix = ENV.fetch("RAILS_RELATIVE_URL_ROOT", "").sub(%r{/\z}, "")

html = HomeController.render(:index, layout: "application")

if prefix.present?
  html.gsub!(%r{(["'(\s])/assets/}, "\\1#{prefix}/assets/")
end

File.write(dist_dir.join("index.html"), html)
File.write(dist_dir.join(".nojekyll"), "")

redirect_target = prefix.present? ? "#{prefix}/" : "/"
not_found_html = <<~HTML
  <!DOCTYPE html>
  <html lang="fr">
    <head>
      <meta charset="utf-8">
      <meta http-equiv="refresh" content="0; url=#{redirect_target}">
      <title>Redirection…</title>
    </head>
    <body>
      <p>Redirection vers <a href="#{redirect_target}">#{redirect_target}</a>…</p>
    </body>
  </html>
HTML
File.write(dist_dir.join("404.html"), not_found_html)

# Self-verification
if prefix.present? && html.match?(%r{["']\s*/assets/})
  abort "Found unprefixed /assets/ URL in generated dist/index.html!"
end

asset_pattern = %r{#{Regexp.escape(prefix)}/assets/([^"'\s)<]+)}
referenced_assets = html.scan(asset_pattern).flatten.uniq

missing_assets = referenced_assets.reject do |rel_path|
  dist_dir.join("assets", rel_path).file?
end

if missing_assets.any?
  abort "Missing compiled asset(s) in dist/assets: #{missing_assets.join(', ')}"
end

puts "Static export succeeded in #{dist_dir} (#{referenced_assets.size} asset(s) verified)."
